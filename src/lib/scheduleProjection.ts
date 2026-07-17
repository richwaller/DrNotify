/**
 * Forward day-projection engine.
 *
 * Rolls a clinician's day forward from "now" using modelled (learned) durations
 * per appointment type, so each upcoming patient gets a PROJECTED time they'll
 * actually be seen — not a flat delay applied to everyone.
 *
 * The projection is what drives:
 *   - the "Upcoming patients" view (revised arrival + projected wait), and
 *   - the SMS rule: notify a patient if their projected wait exceeds the
 *     threshold, sent `notifyLeadMinutes` before their ORIGINAL time.
 */

import type { Appointment } from "@/types";
import { getLearnedDurationMinutes } from "./appointmentTypes";

const MS_PER_MINUTE = 60 * 1000;

function minutesBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MS_PER_MINUTE);
}

export type ProjectionStatus = "completed" | "in_progress" | "upcoming";

export interface ProjectedAppointment {
  appointment: Appointment;
  status: ProjectionStatus;
  scheduledStart: Date;
  scheduledEnd: Date;
  /** Modelled duration used for this slot (minutes). */
  expectedDurationMinutes: number;
  /** When the patient is projected to actually be seen. */
  projectedStart: Date;
  /** When the clinician is projected to finish this patient. */
  projectedEnd: Date;
  /** projectedStart - scheduledStart, floored at 0 (minutes). */
  projectedDelayMinutes: number;
}

/**
 * Project a single clinician's whole day.
 *
 * Logic per appointment (in schedule order):
 *  - completed:   use real actual times; advance the clinician's free cursor to actualEnd.
 *  - in progress: expected finish = max(now, actualStart + learnedDuration).
 *  - upcoming:    projectedStart = max(scheduledStart, clinician free cursor);
 *                 projectedEnd = projectedStart + learnedDuration.
 *
 * Using max(scheduledStart, cursor) means a quicker-than-booked visit lets the
 * clinician catch up (delay shrinks), and natural gaps in the diary reset delay.
 */
export function projectClinicianDay(
  appointments: Appointment[],
  clinicianId: string,
  now: Date
): ProjectedAppointment[] {
  const ordered = appointments
    .filter((a) => a.clinicianId === clinicianId)
    .sort(
      (a, b) =>
        new Date(a.scheduledStart).getTime() -
        new Date(b.scheduledStart).getTime()
    );

  let freeCursor: Date | null = null;
  const projected: ProjectedAppointment[] = [];

  for (const apt of ordered) {
    const scheduledStart = new Date(apt.scheduledStart);
    const scheduledEnd = new Date(apt.scheduledEnd);
    const expectedDurationMinutes = getLearnedDurationMinutes(
      apt.appointmentType,
      clinicianId
    );

    if (apt.actualStart && apt.actualEnd) {
      const actualStart = new Date(apt.actualStart);
      const actualEnd = new Date(apt.actualEnd);
      freeCursor = actualEnd;
      projected.push({
        appointment: apt,
        status: "completed",
        scheduledStart,
        scheduledEnd,
        expectedDurationMinutes,
        projectedStart: actualStart,
        projectedEnd: actualEnd,
        projectedDelayMinutes: Math.max(0, minutesBetween(scheduledStart, actualStart)),
      });
      continue;
    }

    if (apt.actualStart && !apt.actualEnd) {
      const actualStart = new Date(apt.actualStart);
      const modelledEnd = new Date(
        actualStart.getTime() + expectedDurationMinutes * MS_PER_MINUTE
      );
      // Never project a finish in the past.
      const projectedEnd = new Date(Math.max(modelledEnd.getTime(), now.getTime()));
      freeCursor = projectedEnd;
      projected.push({
        appointment: apt,
        status: "in_progress",
        scheduledStart,
        scheduledEnd,
        expectedDurationMinutes,
        projectedStart: actualStart,
        projectedEnd,
        projectedDelayMinutes: Math.max(0, minutesBetween(scheduledStart, actualStart)),
      });
      continue;
    }

    // Upcoming
    const projectedStart: Date = freeCursor
      ? new Date(Math.max(freeCursor.getTime(), scheduledStart.getTime()))
      : scheduledStart;
    const projectedEnd: Date = new Date(
      projectedStart.getTime() + expectedDurationMinutes * MS_PER_MINUTE
    );
    freeCursor = projectedEnd;
    projected.push({
      appointment: apt,
      status: "upcoming",
      scheduledStart,
      scheduledEnd,
      expectedDurationMinutes,
      projectedStart,
      projectedEnd,
      projectedDelayMinutes: Math.max(0, minutesBetween(scheduledStart, projectedStart)),
    });
  }

  return projected;
}

/** Project every clinician and return a flat list of upcoming appointments. */
export function projectUpcoming(
  appointments: Appointment[],
  now: Date
): ProjectedAppointment[] {
  const clinicianIds = Array.from(new Set(appointments.map((a) => a.clinicianId)));
  const all = clinicianIds.flatMap((cid) =>
    projectClinicianDay(appointments, cid, now)
  );
  return all
    .filter((p) => p.status === "upcoming")
    .sort((a, b) => a.projectedStart.getTime() - b.projectedStart.getTime());
}

/** Find the projection for one appointment (or null). */
export function projectAppointment(
  appointments: Appointment[],
  appointmentId: string,
  now: Date
): ProjectedAppointment | null {
  const apt = appointments.find((a) => a.id === appointmentId);
  if (!apt) return null;
  const day = projectClinicianDay(appointments, apt.clinicianId, now);
  return day.find((p) => p.appointment.id === appointmentId) ?? null;
}

/**
 * Current running delay for a clinician right now — how many minutes late the
 * in-progress patient is projected to finish vs their scheduled end. Falls back
 * to the next upcoming patient's projected delay, else 0. Used for the card badge.
 */
export function currentClinicianDelayMinutes(
  appointments: Appointment[],
  clinicianId: string,
  now: Date
): number {
  const day = projectClinicianDay(appointments, clinicianId, now);
  const inProgress = day.find((p) => p.status === "in_progress");
  if (inProgress) {
    return Math.max(0, minutesBetween(inProgress.scheduledEnd, inProgress.projectedEnd));
  }
  const nextUpcoming = day.find((p) => p.status === "upcoming");
  return nextUpcoming ? nextUpcoming.projectedDelayMinutes : 0;
}

export type NotifyState =
  | "on_track" // projected wait within threshold — no SMS
  | "sent" // over threshold and we're within the lead window — SMS goes now
  | "scheduled"; // over threshold but lead window not reached yet

export interface NotifyDecision {
  state: NotifyState;
  /** Original-time minus lead: the moment the SMS is (or will be) sent. */
  notifyAt: Date;
  projectedDelayMinutes: number;
  /** Recommended clinic arrival time (projectedStart minus safety buffer). */
  recommendedArrival: Date;
}

/**
 * The core notify rule.
 *   Notify if:  projectedDelayMinutes  >  thresholdMinutes   (strictly greater)
 *   Notify at:  originalScheduledStart  -  leadMinutes
 */
export function getNotifyDecision(
  projection: ProjectedAppointment,
  now: Date,
  thresholdMinutes: number,
  leadMinutes: number,
  safetyBufferMinutes: number
): NotifyDecision {
  const notifyAt = new Date(
    projection.scheduledStart.getTime() - leadMinutes * MS_PER_MINUTE
  );
  const recommendedArrival = new Date(
    projection.projectedStart.getTime() - safetyBufferMinutes * MS_PER_MINUTE
  );

  const base = {
    notifyAt,
    projectedDelayMinutes: projection.projectedDelayMinutes,
    recommendedArrival,
  };

  if (projection.projectedDelayMinutes <= thresholdMinutes) {
    return { state: "on_track", ...base };
  }
  return {
    state: now.getTime() >= notifyAt.getTime() ? "sent" : "scheduled",
    ...base,
  };
}
