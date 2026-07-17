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

/**
 * Booking category for an appointment. In production this maps from the
 * practice management system's appointment reason / service code.
 * Drives the modelled ("learned") duration used by the day projection.
 *
 * These mirror common GP diary tags (e.g. Best Practice / MedicalDirector).
 */
export type AppointmentType =
  | "standard_consult"
  | "script_renewal"
  | "results_review"
  | "complex_consult"
  | "new_patient"
  | "minor_procedure";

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
  /** Booking type/tag. Optional for backwards compatibility; defaults to "standard_consult". */
  appointmentType?: AppointmentType;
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
  /**
   * Lead time (minutes) before a patient's ORIGINAL appointment time at which
   * we evaluate their projected wait and, if it exceeds the threshold, send the
   * heads-up SMS. Default 45.
   */
  notifyLeadMinutes: number;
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
