/**
 * DrNotify — Core domain types
 * Lightweight scheduling intelligence for medical practices.
 */

export type ClinicianId = string;
export type AppointmentId = string;
export type PatientId = string;

export interface Clinician {
  id: ClinicianId;
  name: string;
  title?: string;
  /** Optional profile image URL; fallback to initials if missing */
  avatarUrl?: string;
}

export interface Patient {
  id: PatientId;
  name: string;
  phone: string;
}

export interface Appointment {
  id: AppointmentId;
  clinicianId: ClinicianId;
  patientId: PatientId;
  patient: Patient;
  scheduledStart: string; // ISO datetime
  scheduledEnd: string;
  /** When the appointment actually started (ISO), null if not started */
  actualStart: string | null;
  /** When the appointment actually ended (ISO), null if in progress */
  actualEnd: string | null;
  /** Duration in minutes as originally scheduled */
  scheduledDurationMinutes: number;
}

export type SmsStatus = "pending" | "sent" | "delivered" | "failed";

export interface SmsLog {
  id: string;
  appointmentId: AppointmentId;
  patientId: PatientId;
  patientName: string;
  patientPhone: string;
  message: string;
  status: SmsStatus;
  sentAt: string;
  twilioSid?: string;
  error?: string;
}

export interface Settings {
  smsEnabled: boolean;
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioFromNumber: string;
  /** Minutes of delay before sending "running behind" SMS (default 10) */
  delayNotificationThresholdMinutes: number;
  /** Never advise arriving less than this many minutes before (default 5) */
  safetyBufferMinutes: number;
  /** How many minutes before the appointment to send the text (default 60) */
  textScheduleMinutesAhead: number;
  /** Custom SMS template for "running behind" messages. Placeholders: {Title}, {Last Name}, {Dr Name}, {Current Delay Time}, {Adjusted Appointment Time}, {Clinic Name} */
  smsDelayTemplate?: string;
}

/** Single day's aggregate for trends */
export interface DayTrend {
  date: string; // YYYY-MM-DD
  averageDelayMinutes: number;
  averageAppointmentDurationMinutes: number;
  percentDaysOver15MinDelay: number;
  totalAppointments: number;
}

/** Per-clinician trend summary */
export interface ClinicianTrend {
  clinicianId: ClinicianId;
  clinicianName: string;
  averageDelayMinutes: number;
  medianDelayMinutes: number;
  averageAppointmentDurationMinutes: number;
  percentDaysOver15MinDelay: number;
}
