/**
 * In-memory data store for demo/API.
 * In production this would be a database.
 */

import type { Appointment, Clinician, SmsLog, Settings, DayTrend, ClinicianTrend } from "@/types";
import { getMockAppointments, getMockTrends, getMockSmsLogs, mockClinicians, defaultSettings } from "./mockData";

let appointments: Appointment[] = getMockAppointments();
let clinicians: Clinician[] = [...mockClinicians];
let smsLogs: SmsLog[] = getMockSmsLogs();
let settings: Settings = { ...defaultSettings };
const { days: trendDays, clinicians: initialClinicianTrends } = getMockTrends();
let trends: { days: DayTrend[]; clinicians: ClinicianTrend[] } = {
  days: trendDays,
  clinicians: [...initialClinicianTrends],
};

export const store = {
  getAppointments: (): Appointment[] => appointments,
  setAppointments: (next: Appointment[]) => {
    appointments = next;
  },
  getAppointment: (id: string): Appointment | undefined =>
    appointments.find((a) => a.id === id),
  updateAppointment: (id: string, patch: Partial<Appointment>) => {
    const i = appointments.findIndex((a) => a.id === id);
    if (i === -1) return;
    appointments[i] = { ...appointments[i], ...patch };
  },

  getClinicians: (): Clinician[] => clinicians,
  getClinician: (id: string): Clinician | undefined =>
    clinicians.find((c) => c.id === id),
  addClinician: (c: Omit<Clinician, "id">) => {
    const nextId = `c${clinicians.length + 1}`;
    const newClinician: Clinician = { ...c, id: nextId };
    clinicians = [...clinicians, newClinician];
    const newTrend: ClinicianTrend = {
      clinicianId: nextId,
      clinicianName: c.name,
      averageDelayMinutes: 0,
      medianDelayMinutes: 0,
      averageAppointmentDurationMinutes: 0,
      percentDaysOver15MinDelay: 0,
    };
    trends = {
      ...trends,
      clinicians: [...trends.clinicians, newTrend],
    };
    return newClinician;
  },

  getSmsLogs: (): SmsLog[] => smsLogs,
  addSmsLog: (log: SmsLog) => {
    smsLogs = [log, ...smsLogs];
  },

  getSettings: (): Settings => settings,
  setSettings: (next: Partial<Settings>) => {
    settings = { ...settings, ...next };
  },

  getTrends: (): { days: DayTrend[]; clinicians: ClinicianTrend[] } => trends,
};
