/**
 * Real-Time Delay Engine
 *
 * Compares scheduled vs actual start times, computes cumulative delay per clinician,
 * and predicts revised arrival times for upcoming patients.
 *
 * Logic:
 * 1. Delay for a slot = actualStart - scheduledStart (minutes).
 * 2. Cumulative delay = sum of (actualEnd - scheduledEnd) for each completed slot,
 *    or equivalently: delay so far + (now - scheduledEnd) for current slot if in progress.
 * 3. Revised arrival = scheduledStart + cumulativeDelayAtStartOfSlot, with safety buffer.
 */

import type { Appointment } from "@/types";

const MS_PER_MINUTE = 60 * 1000;

/** Parse ISO date string to Date (handles date-only and full ISO) */
function parseDate(s: string): Date {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid date: ${s}`);
  return d;
}

/** Minutes between two dates (can be negative) */
export function minutesBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MS_PER_MINUTE);
}

/**
 * Delay at the moment an appointment started: how many minutes late did we start?
 * actualStart - scheduledStart (in minutes).
 */
export function delayAtStart(appointment: Appointment): number | null {
  if (!appointment.actualStart) return null;
  const scheduled = parseDate(appointment.scheduledStart);
  const actual = parseDate(appointment.actualStart);
  return minutesBetween(scheduled, actual);
}

/**
 * For a completed appointment: overtime = (actualEnd - actualStart) - scheduledDuration.
 * Positive = ran over, negative = finished early.
 */
export function overtimeMinutes(appointment: Appointment): number | null {
  if (!appointment.actualStart || !appointment.actualEnd) return null;
  const start = parseDate(appointment.actualStart);
  const end = parseDate(appointment.actualEnd);
  const actualDuration = minutesBetween(start, end);
  return actualDuration - appointment.scheduledDurationMinutes;
}

/**
 * Cumulative delay for a clinician at a given point in time, based on appointments
 * that have already started. Each appointment contributes:
 * - If ended: (actualEnd - scheduledEnd) = delay at start + overtime
 * - If in progress: (now - scheduledEnd) for current; previous completed ones as above
 */
export function cumulativeDelayMinutes(
  now: Date,
  appointments: Appointment[],
  clinicianId: string
): number {
  const clinicianAppointments = appointments
    .filter((a) => a.clinicianId === clinicianId && a.actualStart)
    .sort(
      (a, b) =>
        parseDate(a.scheduledStart).getTime() -
        parseDate(b.scheduledStart).getTime()
    );

  let cumulative = 0;
  for (const apt of clinicianAppointments) {
    const scheduledEnd = parseDate(apt.scheduledEnd);
    if (apt.actualEnd) {
      const actualEnd = parseDate(apt.actualEnd);
      cumulative += minutesBetween(scheduledEnd, actualEnd);
    } else {
      // In progress: delay so far = now - scheduledEnd
      cumulative += minutesBetween(scheduledEnd, now);
    }
  }
  return cumulative;
}

/**
 * Revised arrival time for a patient (scheduled start + cumulative delay at the
 * beginning of that slot), with a safety buffer so we never advise arriving
 * less than `safetyBufferMinutes` before the revised time.
 * Returns ISO time string for the recommended arrival.
 * When clinicianDelayOverride is provided (e.g. for demo), that delay in minutes
 * is used instead of computing from appointments.
 */
export function revisedArrivalTime(
  appointment: Appointment,
  appointments: Appointment[],
  safetyBufferMinutes: number,
  clinicianDelayOverride?: number
): string {
  const scheduledStart = parseDate(appointment.scheduledStart);

  let delayMinutes: number;
  if (clinicianDelayOverride !== undefined) {
    delayMinutes = clinicianDelayOverride;
  } else {
    const clinicianId = appointment.clinicianId;
    const beforeThisSlot = appointments
      .filter(
        (a) =>
          a.clinicianId === clinicianId &&
          parseDate(a.scheduledStart).getTime() < scheduledStart.getTime() &&
          a.actualStart
      )
      .sort(
        (a, b) =>
          parseDate(a.scheduledStart).getTime() -
          parseDate(b.scheduledStart).getTime()
      );

    const now = new Date();
    let cumulative = 0;
    for (const apt of beforeThisSlot) {
      const schedEnd = parseDate(apt.scheduledEnd);
      if (apt.actualEnd) {
        cumulative += minutesBetween(schedEnd, parseDate(apt.actualEnd));
      } else {
        cumulative += minutesBetween(schedEnd, now);
      }
    }
    delayMinutes = cumulative;
  }

  const revised = new Date(scheduledStart.getTime() + delayMinutes * MS_PER_MINUTE);
  const withBuffer = new Date(
    revised.getTime() - safetyBufferMinutes * MS_PER_MINUTE
  );
  return withBuffer.toISOString();
}

/**
 * Current duration in minutes for an in-progress appointment (actualStart set, actualEnd null).
 */
export function currentDurationMinutes(appointment: Appointment, now: Date): number | null {
  if (!appointment.actualStart || appointment.actualEnd) return null;
  return minutesBetween(parseDate(appointment.actualStart), now);
}

/**
 * Average actual appointment duration (minutes) for completed appointments on the given day.
 * Only includes appointments with both actualStart and actualEnd on the same calendar day as refDate.
 * Returns null if there are no completed appointments on that day.
 */
export function todayAverageAppointmentDurationMinutes(
  appointments: Appointment[],
  refDate: Date
): number | null {
  const refDay = refDate.toISOString().slice(0, 10); // YYYY-MM-DD
  const completed = appointments.filter((a) => {
    if (!a.actualStart || !a.actualEnd) return false;
    const startDay = parseDate(a.actualStart).toISOString().slice(0, 10);
    return startDay === refDay;
  });
  if (completed.length === 0) return null;
  const total = completed.reduce((sum, a) => {
    const start = parseDate(a.actualStart!);
    const end = parseDate(a.actualEnd!);
    return sum + minutesBetween(start, end);
  }, 0);
  return Math.round(total / completed.length);
}

/**
 * Format delay for display: "+12 min" or "On time" or "+0 min"
 */
export function formatDelay(minutes: number): string {
  if (minutes <= 0) return "On time";
  return `+${minutes} min`;
}

/**
 * Current delay for the whole "day" (all clinicians) — we use the max clinician delay
 * as the practice-level delay for the header, or average depending on product preference.
 * Here we use max so the badge reflects "worst" delay.
 */
export function practiceDelayMinutes(
  now: Date,
  appointments: Appointment[],
  clinicianIds: string[]
): number {
  let max = 0;
  for (const cid of clinicianIds) {
    const d = cumulativeDelayMinutes(now, appointments, cid);
    if (d > max) max = d;
  }
  return max;
}
