/**
 * Appointment types + modelled ("learned") durations.
 *
 * PROTOTYPE NOTE (for the dev team):
 * In production the LEARNED duration should come from a model trained on this
 * practice's historical actuals — grouped by appointment type AND clinician,
 * with a fallback chain: (clinician + type) -> (practice + type) -> scheduled slot.
 * Here the values are hard-coded so the concept is visible in the mockup.
 *
 * Tags mirror common GP diary reasons (Best Practice / MedicalDirector style).
 */

import type { AppointmentType } from "@/types";

export interface AppointmentTypeMeta {
  id: AppointmentType;
  label: string;
  shortLabel: string;
  /** Length of the slot as booked in the diary. */
  scheduledDurationMinutes: number;
  /** Modelled real-world duration from history (mock value). */
  learnedDurationMinutes: number;
  /** Tailwind classes for a small pill/badge. */
  colorClass: string;
}

export const APPOINTMENT_TYPES: Record<AppointmentType, AppointmentTypeMeta> = {
  standard_consult: {
    id: "standard_consult",
    label: "Standard consult",
    shortLabel: "Standard",
    scheduledDurationMinutes: 15,
    learnedDurationMinutes: 17,
    colorClass: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
  },
  script_renewal: {
    id: "script_renewal",
    label: "Script renewal",
    shortLabel: "Script",
    scheduledDurationMinutes: 15,
    learnedDurationMinutes: 8,
    colorClass: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20",
  },
  results_review: {
    id: "results_review",
    label: "Results review",
    shortLabel: "Results",
    scheduledDurationMinutes: 15,
    learnedDurationMinutes: 10,
    colorClass: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20",
  },
  complex_consult: {
    id: "complex_consult",
    label: "Complex consult",
    shortLabel: "Complex",
    scheduledDurationMinutes: 30,
    learnedDurationMinutes: 34,
    colorClass: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  },
  new_patient: {
    id: "new_patient",
    label: "New patient",
    shortLabel: "New patient",
    scheduledDurationMinutes: 20,
    learnedDurationMinutes: 25,
    colorClass: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20",
  },
  minor_procedure: {
    id: "minor_procedure",
    label: "Minor procedure",
    shortLabel: "Procedure",
    scheduledDurationMinutes: 20,
    learnedDurationMinutes: 28,
    colorClass: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
  },
};

export const DEFAULT_APPOINTMENT_TYPE: AppointmentType = "standard_consult";

/**
 * Per-clinician pace multiplier. Demonstrates that the duration model is
 * personalised per clinician (some run faster/slower than the practice mean).
 * Mock only — production would derive this from each clinician's history.
 */
const CLINICIAN_PACE: Record<string, number> = {
  c1: 0.95, // Dr. Chen — slightly quicker than average
  c2: 1.0, // Dr. Wilson — on the practice average
  c3: 1.15, // Dr. Martinez — tends to run longer
};

export function getAppointmentTypeMeta(
  type: AppointmentType | undefined
): AppointmentTypeMeta {
  return APPOINTMENT_TYPES[type ?? DEFAULT_APPOINTMENT_TYPE];
}

/**
 * Modelled duration (minutes) for an appointment of the given type, optionally
 * personalised for a clinician.
 */
export function getLearnedDurationMinutes(
  type: AppointmentType | undefined,
  clinicianId?: string
): number {
  const meta = getAppointmentTypeMeta(type);
  const pace = clinicianId ? CLINICIAN_PACE[clinicianId] ?? 1 : 1;
  return Math.round(meta.learnedDurationMinutes * pace);
}
