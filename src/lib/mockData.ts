/**
 * Demo data: 3 clinicians, realistic mix of on-time, 12 min behind, 28 min behind.
 * All times are for "today" in local time; we use ISO strings for API consistency.
 */

import type { Appointment, Clinician, Patient, DayTrend, ClinicianTrend, SmsLog } from "@/types";

function todayISO(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function addMinutes(iso: string, minutes: number): string {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
}

export const mockClinicians: Clinician[] = [
  { id: "c1", name: "Dr. Sarah Chen", title: "GP", avatarUrl: "/Dr1profilepic.jpg" },
  { id: "c2", name: "Dr. James Wilson", title: "GP", avatarUrl: "/Dr2profilepic.jpg" },
  { id: "c3", name: "Dr. Emma Martinez", title: "GP", avatarUrl: "/Dr3profilepic.jpg" },
];

const patients: Patient[] = [
  { id: "p1", name: "Alex Thompson", phone: "+15551234001" },
  { id: "p2", name: "Jordan Lee", phone: "+15551234002" },
  { id: "p3", name: "Sam Taylor", phone: "+15551234003" },
  { id: "p4", name: "Casey Brown", phone: "+15551234004" },
  { id: "p5", name: "Riley Davis", phone: "+15551234005" },
  { id: "p6", name: "Morgan Clark", phone: "+15551234006" },
  { id: "p7", name: "Quinn White", phone: "+15551234007" },
  { id: "p8", name: "Reese Adams", phone: "+15551234008" },
  { id: "p9", name: "Parker Green", phone: "+15551234009" },
];

/**
 * Demo scenario — three clinicians, all mid-morning (demo "now" is 09:45).
 * Each has a back-to-back schedule so the day-projection engine can roll delay
 * forward using modelled (learned) durations per GP appointment type.
 *
 *   c1 Dr. Chen     — on track. Projected waits stay under 10 min → NO SMS.
 *   c2 Dr. Wilson   — behind, but a script renewal lets him recover. Early
 *                     patients notified; later ones drop back under 10 → NO SMS.
 *   c3 Dr. Martinez — complex consults compound. Every downstream patient > 10 → SMS.
 */
export function getMockAppointments(): Appointment[] {
  const base = new Date();
  const todayStart = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 8, 0, 0);

  function t(h: number, m: number): string {
    const d = new Date(todayStart);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }

  type Row = Omit<Appointment, "patient" | "patientId"> & { patientIndex: number };

  const rows: Row[] = [
    // ---- Dr. Chen (c1) — on track ----
    { id: "a1", clinicianId: "c1", patientIndex: 0, appointmentType: "standard_consult", scheduledStart: t(9, 0), scheduledEnd: t(9, 15), actualStart: t(9, 0), actualEnd: t(9, 16), scheduledDurationMinutes: 15 },
    { id: "a2", clinicianId: "c1", patientIndex: 1, appointmentType: "standard_consult", scheduledStart: t(9, 15), scheduledEnd: t(9, 30), actualStart: t(9, 16), actualEnd: t(9, 33), scheduledDurationMinutes: 15 },
    { id: "a3", clinicianId: "c1", patientIndex: 2, appointmentType: "script_renewal", scheduledStart: t(9, 30), scheduledEnd: t(9, 45), actualStart: t(9, 33), actualEnd: null, scheduledDurationMinutes: 15 },
    { id: "a4", clinicianId: "c1", patientIndex: 3, appointmentType: "standard_consult", scheduledStart: t(9, 45), scheduledEnd: t(10, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 15 },
    { id: "a5", clinicianId: "c1", patientIndex: 4, appointmentType: "results_review", scheduledStart: t(10, 0), scheduledEnd: t(10, 15), actualStart: null, actualEnd: null, scheduledDurationMinutes: 15 },
    { id: "a6", clinicianId: "c1", patientIndex: 5, appointmentType: "standard_consult", scheduledStart: t(10, 15), scheduledEnd: t(10, 30), actualStart: null, actualEnd: null, scheduledDurationMinutes: 15 },

    // ---- Dr. Wilson (c2) — behind, recovers after a script renewal ----
    { id: "b1", clinicianId: "c2", patientIndex: 6, appointmentType: "new_patient", scheduledStart: t(9, 0), scheduledEnd: t(9, 20), actualStart: t(9, 10), actualEnd: t(9, 38), scheduledDurationMinutes: 20 },
    { id: "b2", clinicianId: "c2", patientIndex: 7, appointmentType: "standard_consult", scheduledStart: t(9, 20), scheduledEnd: t(9, 40), actualStart: t(9, 38), actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "b3", clinicianId: "c2", patientIndex: 8, appointmentType: "standard_consult", scheduledStart: t(9, 40), scheduledEnd: t(10, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "b4", clinicianId: "c2", patientIndex: 0, appointmentType: "script_renewal", scheduledStart: t(10, 0), scheduledEnd: t(10, 20), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "b5", clinicianId: "c2", patientIndex: 1, appointmentType: "standard_consult", scheduledStart: t(10, 20), scheduledEnd: t(10, 40), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "b6", clinicianId: "c2", patientIndex: 2, appointmentType: "results_review", scheduledStart: t(10, 40), scheduledEnd: t(11, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },

    // ---- Dr. Martinez (c3) — complex consults compound the delay ----
    { id: "d1", clinicianId: "c3", patientIndex: 3, appointmentType: "complex_consult", scheduledStart: t(9, 0), scheduledEnd: t(9, 30), actualStart: t(9, 18), actualEnd: t(9, 44), scheduledDurationMinutes: 30 },
    { id: "d2", clinicianId: "c3", patientIndex: 4, appointmentType: "complex_consult", scheduledStart: t(9, 30), scheduledEnd: t(10, 0), actualStart: t(9, 44), actualEnd: null, scheduledDurationMinutes: 30 },
    { id: "d3", clinicianId: "c3", patientIndex: 5, appointmentType: "new_patient", scheduledStart: t(10, 0), scheduledEnd: t(10, 20), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "d4", clinicianId: "c3", patientIndex: 6, appointmentType: "standard_consult", scheduledStart: t(10, 20), scheduledEnd: t(10, 40), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "d5", clinicianId: "c3", patientIndex: 7, appointmentType: "script_renewal", scheduledStart: t(10, 40), scheduledEnd: t(11, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "d6", clinicianId: "c3", patientIndex: 8, appointmentType: "minor_procedure", scheduledStart: t(11, 0), scheduledEnd: t(11, 20), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
  ];

  return rows.map(({ patientIndex, ...rest }) => ({
    ...rest,
    patientId: patients[patientIndex].id,
    patient: patients[patientIndex],
  }));
}

/**
 * Mock SMS logs — the patients whose projected wait already exceeded the
 * threshold and whose notify window (T-45) has passed by the demo "now" (09:45).
 * These are the appointments the day-projection engine would already have texted.
 */
export function getMockSmsLogs(): SmsLog[] {
  const appointments = getMockAppointments();
  const alreadyNotifiedIds = ["b3", "d3"]; // over 10 min projected wait, T-45 passed
  const sentAt = new Date();
  sentAt.setMinutes(sentAt.getMinutes() - 20);
  return alreadyNotifiedIds
    .map((id) => appointments.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .map((apt, i) => ({
      id: `sms-mock-${apt.id}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patient.name,
      patientPhone: apt.patient.phone,
      message: `Hi ${apt.patient.name.split(" ").slice(-1)[0]}, your appointment is running behind. Please plan to arrive a little later than booked — details to follow.`,
      status: "delivered" as const,
      sentAt: sentAt.toISOString(),
      twilioSid: `SM${String(i + 1).padStart(32, "0")}`,
    }));
}

/** Median of an array of numbers (sorts a copy; returns 0 for empty). */
function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Mean of an array of numbers. */
function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((s, n) => s + n, 0) / values.length;
}

/**
 * Mock 30-day delay values per clinician (minutes). Used to derive average, median, and % >15.
 * c1: mostly low (0–8), c2: medium (5–18), c3: higher (10–25).
 */
function getMockDelayMinutesPerClinician(
  clinicianKey: "c1" | "c2" | "c3"
): number[] {
  const days = 30;
  switch (clinicianKey) {
    case "c1":
      return Array.from({ length: days }, () =>
        Math.round(2 + Math.random() * 6)
      );
    case "c2":
      return Array.from({ length: days }, () =>
        Math.round(5 + Math.random() * 13)
      );
    case "c3":
      return Array.from({ length: days }, () =>
        Math.round(10 + Math.random() * 15)
      );
    default:
      return [];
  }
}

/** Last 30 days of trend data for charts */
export function getMockTrends(): { days: DayTrend[]; clinicians: ClinicianTrend[] } {
  const days: DayTrend[] = [];
  const base = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    const avgDelay = 5 + Math.round(Math.random() * 12);
    const avgDuration = 22 + Math.round(Math.random() * 8);
    const pctOver15 = Math.round(20 + Math.random() * 40);
    days.push({
      date: d.toISOString().slice(0, 10),
      averageDelayMinutes: avgDelay,
      averageAppointmentDurationMinutes: avgDuration,
      percentDaysOver15MinDelay: Math.min(100, pctOver15),
      totalAppointments: 18 + Math.floor(Math.random() * 12),
    });
  }

  const clinicianConfig: { id: "c1" | "c2" | "c3"; name: string; avgDuration: number }[] = [
    { id: "c1", name: "Dr. Sarah Chen", avgDuration: 21 },
    { id: "c2", name: "Dr. James Wilson", avgDuration: 24 },
    { id: "c3", name: "Dr. Emma Martinez", avgDuration: 28 },
  ];

  const clinicians: ClinicianTrend[] = clinicianConfig.map(({ id, name, avgDuration }) => {
    const delayMinutes = getMockDelayMinutesPerClinician(id);
    const avgDelay = Math.round(average(delayMinutes));
    const medianDelay = Math.round(median(delayMinutes));
    const over15 = delayMinutes.filter((m) => m > 15).length;
    const percentDaysOver15MinDelay = Math.round((over15 / delayMinutes.length) * 100);
    return {
      clinicianId: id,
      clinicianName: name,
      averageDelayMinutes: avgDelay,
      medianDelayMinutes: medianDelay,
      averageAppointmentDurationMinutes: avgDuration,
      percentDaysOver15MinDelay: percentDaysOver15MinDelay,
    };
  });

  return { days, clinicians };
}

export const defaultSmsDelayTemplate = `Hi {Title} {Last Name}, 
{Dr Name} is running {Current Delay Time} behind today.
Please arrive at {Adjusted Appointment Time} so you won't have to wait. We apologise for the inconvenience. We'll update you if anything changes.

{Clinic Name}`;

export const defaultSettings = {
  smsEnabled: false,
  twilioAccountSid: "",
  twilioAuthToken: "",
  twilioFromNumber: "",
  delayNotificationThresholdMinutes: 10,
  safetyBufferMinutes: 5,
  textScheduleMinutesAhead: 60,
  notifyLeadMinutes: 45,
  smsDelayTemplate: defaultSmsDelayTemplate,
};
