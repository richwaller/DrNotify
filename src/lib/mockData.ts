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
 * c1: On time — first started on time, will end on time
 * c2: 12 min behind — started 12 min late, current in progress
 * c3: 28 min behind — started 28 min late, current in progress
 */
export function getMockAppointments(): Appointment[] {
  const base = new Date();
  const todayStart = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 8, 0, 0);

  function t(h: number, m: number): string {
    const d = new Date(todayStart);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }

  return [
    // Dr. Chen (c1) — on time
    {
      id: "a1",
      clinicianId: "c1",
      patientId: "p1",
      patient: patients[0],
      scheduledStart: t(9, 0),
      scheduledEnd: t(9, 20),
      actualStart: t(9, 0),
      actualEnd: t(9, 20),
      scheduledDurationMinutes: 20,
    },
    {
      id: "a2",
      clinicianId: "c1",
      patientId: "p2",
      patient: patients[1],
      scheduledStart: t(9, 20),
      scheduledEnd: t(9, 40),
      actualStart: t(9, 20),
      actualEnd: null, // in progress
      scheduledDurationMinutes: 20,
    },
    {
      id: "a3",
      clinicianId: "c1",
      patientId: "p3",
      patient: patients[2],
      scheduledStart: t(9, 40),
      scheduledEnd: t(10, 0),
      actualStart: null,
      actualEnd: null,
      scheduledDurationMinutes: 20,
    },
    // Dr. Wilson (c2) — 12 min behind
    {
      id: "a4",
      clinicianId: "c2",
      patientId: "p4",
      patient: patients[3],
      scheduledStart: t(9, 0),
      scheduledEnd: t(9, 25),
      actualStart: t(9, 12), // 12 min late
      actualEnd: t(9, 35),
      scheduledDurationMinutes: 25,
    },
    {
      id: "a5",
      clinicianId: "c2",
      patientId: "p5",
      patient: patients[4],
      scheduledStart: t(9, 25),
      scheduledEnd: t(9, 50),
      actualStart: t(9, 35),
      actualEnd: null,
      scheduledDurationMinutes: 25,
    },
    {
      id: "a6",
      clinicianId: "c2",
      patientId: "p6",
      patient: patients[5],
      scheduledStart: t(9, 50),
      scheduledEnd: t(10, 15),
      actualStart: null,
      actualEnd: null,
      scheduledDurationMinutes: 25,
    },
    // Dr. Martinez (c3) — 28 min behind
    {
      id: "a7",
      clinicianId: "c3",
      patientId: "p7",
      patient: patients[6],
      scheduledStart: t(9, 0),
      scheduledEnd: t(9, 30),
      actualStart: t(9, 28), // 28 min late
      actualEnd: t(9, 55),
      scheduledDurationMinutes: 30,
    },
    {
      id: "a8",
      clinicianId: "c3",
      patientId: "p8",
      patient: patients[7],
      scheduledStart: t(9, 30),
      scheduledEnd: t(10, 0),
      actualStart: t(9, 55),
      actualEnd: null,
      scheduledDurationMinutes: 30,
    },
    {
      id: "a9",
      clinicianId: "c3",
      patientId: "p9",
      patient: patients[8],
      scheduledStart: t(10, 0),
      scheduledEnd: t(10, 30),
      actualStart: null,
      actualEnd: null,
      scheduledDurationMinutes: 30,
    },
    // Upcoming schedule (afternoon) — visible in "Upcoming Patients"
    { id: "a10", clinicianId: "c1", patientId: "p4", patient: patients[3], scheduledStart: t(14, 0), scheduledEnd: t(14, 20), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "a11", clinicianId: "c1", patientId: "p5", patient: patients[4], scheduledStart: t(14, 20), scheduledEnd: t(14, 40), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "a12", clinicianId: "c1", patientId: "p6", patient: patients[5], scheduledStart: t(14, 40), scheduledEnd: t(15, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 20 },
    { id: "a13", clinicianId: "c2", patientId: "p7", patient: patients[6], scheduledStart: t(14, 0), scheduledEnd: t(14, 25), actualStart: null, actualEnd: null, scheduledDurationMinutes: 25 },
    { id: "a14", clinicianId: "c2", patientId: "p8", patient: patients[7], scheduledStart: t(14, 25), scheduledEnd: t(14, 50), actualStart: null, actualEnd: null, scheduledDurationMinutes: 25 },
    { id: "a15", clinicianId: "c2", patientId: "p9", patient: patients[8], scheduledStart: t(14, 50), scheduledEnd: t(15, 15), actualStart: null, actualEnd: null, scheduledDurationMinutes: 25 },
    { id: "a16", clinicianId: "c3", patientId: "p1", patient: patients[0], scheduledStart: t(15, 0), scheduledEnd: t(15, 30), actualStart: null, actualEnd: null, scheduledDurationMinutes: 30 },
    { id: "a17", clinicianId: "c3", patientId: "p2", patient: patients[1], scheduledStart: t(15, 30), scheduledEnd: t(16, 0), actualStart: null, actualEnd: null, scheduledDurationMinutes: 30 },
    { id: "a18", clinicianId: "c3", patientId: "p3", patient: patients[2], scheduledStart: t(16, 0), scheduledEnd: t(16, 30), actualStart: null, actualEnd: null, scheduledDurationMinutes: 30 },
  ];
}

/** Mock SMS logs for some upcoming appointments so the UI shows "SMS Sent" for a few rows. */
export function getMockSmsLogs(): SmsLog[] {
  const appointments = getMockAppointments();
  const demoTime = new Date();
  demoTime.setHours(9, 15, 0, 0);
  const upcoming = appointments
    .filter((a) => !a.actualStart && new Date(a.scheduledStart) >= demoTime)
    .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime())
    .slice(0, 5);
  const sentAt = new Date();
  sentAt.setMinutes(sentAt.getMinutes() - 30);
  return upcoming.slice(0, 3).map((apt, i) => ({
    id: `sms-mock-${apt.id}`,
    appointmentId: apt.id,
    patientId: apt.patientId,
    patientName: apt.patient.name,
    patientPhone: apt.patient.phone,
    message: `Your appointment is at ${new Date(apt.scheduledStart).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.`,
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
  smsDelayTemplate: defaultSmsDelayTemplate,
};
