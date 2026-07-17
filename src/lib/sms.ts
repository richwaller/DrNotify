/**
 * SMS notification logic and Twilio integration.
 * Avoids spamming: only send once per threshold crossing (track per appointment).
 */

import type { Appointment, Settings, SmsLog } from "@/types";
import { store } from "./store";
import { projectAppointment, getNotifyDecision } from "./scheduleProjection";

/** Format time for SMS e.g. "10:25am" */
function formatTimeForSms(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, "0")}${ampm}`;
}

/** Derive last name from full name (last word); title we don't have so use empty unless we add it later */
function getPatientLastName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts.length > 1 ? parts[parts.length - 1]! : fullName;
}

export type SmsVariant = "on_time" | "running_behind";

const DEFAULT_DELAY_TEMPLATE = `Hi {Title} {Last Name}, {Dr Name} is running {Current Delay Time} behind today.
Please arrive at {Adjusted Appointment Time} so you won't have to wait. We apologise for the inconvenience. We'll update you if anything changes.`;

export function buildSmsMessage(
  variant: SmsVariant,
  patientName: string,
  clinicianName: string,
  scheduledTime: string,
  revisedArrivalIso?: string,
  delayMinutes?: number,
  clinicName: string = "Your Clinic",
  customDelayTemplate?: string
): string {
  const scheduledStr = formatTimeForSms(scheduledTime);
  if (variant === "on_time") {
    return `Hi ${patientName}, your ${scheduledStr} appointment with ${clinicianName} is running on time. See you shortly. – ${clinicName}`;
  }
  const revisedStr = revisedArrivalIso ? formatTimeForSms(revisedArrivalIso) : scheduledStr;
  const delayStr = delayMinutes != null ? `${delayMinutes} minutes` : "a bit";
  const template = (customDelayTemplate?.trim() || DEFAULT_DELAY_TEMPLATE)
    .replace(/\{Title\}/g, "") // optional: add patient.title to type later
    .replace(/\{Last Name\}/g, getPatientLastName(patientName))
    .replace(/\{Dr Name\}/g, clinicianName)
    .replace(/\{Current Delay Time\}/g, delayStr)
    .replace(/\{Adjusted Appointment Time\}/g, revisedStr)
    .replace(/\{Clinic Name\}/g, clinicName);
  return template.replace(/\s{2,}/g, " ").trim();
}

/** In-memory: last delay we notified for each appointment (to avoid duplicate sends) */
const lastNotifiedDelayByAppointment = new Map<string, number>();

/**
 * Decide whether we should send "running behind" SMS for this appointment.
 * Only send once per threshold crossing (e.g. first time delay goes over 10 min).
 */
export function shouldSendDelaySms(
  appointmentId: string,
  delayMinutes: number,
  thresholdMinutes: number
): boolean {
  const last = lastNotifiedDelayByAppointment.get(appointmentId) ?? -1;
  if (delayMinutes < thresholdMinutes) return false;
  if (last >= thresholdMinutes) return false; // already sent for this threshold
  lastNotifiedDelayByAppointment.set(appointmentId, delayMinutes);
  return true;
}

/**
 * Send SMS via Twilio. Returns SmsLog with status.
 * If Twilio credentials are missing or invalid, returns a log with status "failed".
 */
export async function sendSms(
  to: string,
  body: string,
  settings: Settings
): Promise<{ sid?: string; status: SmsLog["status"]; error?: string }> {
  if (!settings.smsEnabled || !settings.twilioAccountSid || !settings.twilioAuthToken || !settings.twilioFromNumber) {
    return { status: "failed", error: "SMS not configured or disabled" };
  }
  try {
    const twilio = await import("twilio");
    const client = twilio.default(settings.twilioAccountSid, settings.twilioAuthToken);
    const message = await client.messages.create({
      body,
      from: settings.twilioFromNumber,
      to,
    });
    return { sid: message.sid, status: message.status === "delivered" ? "delivered" : "sent" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: "failed", error: message };
  }
}

/**
 * Evaluate and (if due) send the heads-up SMS for one appointment.
 *
 * New workflow rule:
 *   1. Project the clinician's day and read THIS patient's projected wait.
 *   2. Only notify if projected wait > delayNotificationThresholdMinutes.
 *   3. Only send once we're within notifyLeadMinutes of the ORIGINAL time
 *      (i.e. the T-45 window), and only once per appointment.
 *   4. The message references the original time + a revised clinic arrival time;
 *      it never tells the patient when to leave home.
 */
export async function evaluateAndSendSms(
  appointment: Appointment,
  clinicianName: string,
  clinicName: string = "Your Clinic"
): Promise<SmsLog | null> {
  const settings = store.getSettings();
  const appointments = store.getAppointments();
  const now = new Date();

  const projection = projectAppointment(appointments, appointment.id, now);
  if (!projection || projection.status !== "upcoming") return null;

  const leadMinutes = settings.notifyLeadMinutes ?? 45;
  const decision = getNotifyDecision(
    projection,
    now,
    settings.delayNotificationThresholdMinutes,
    leadMinutes,
    settings.safetyBufferMinutes
  );

  // Only send when over threshold AND inside the lead window.
  if (decision.state !== "sent") return null;

  const delay = decision.projectedDelayMinutes;
  const revisedIso = decision.recommendedArrival.toISOString();

  if (!shouldSendDelaySms(appointment.id, delay, settings.delayNotificationThresholdMinutes)) {
    return null;
  }

  const message = buildSmsMessage(
    "running_behind",
    appointment.patient.name,
    clinicianName,
    appointment.scheduledStart,
    revisedIso,
    delay,
    clinicName,
    settings.smsDelayTemplate
  );

  const result = await sendSms(appointment.patient.phone, message, settings);
  const log: SmsLog = {
    id: `sms-${Date.now()}-${appointment.id}`,
    appointmentId: appointment.id,
    patientId: appointment.patientId,
    patientName: appointment.patient.name,
    patientPhone: appointment.patient.phone,
    message,
    status: result.status,
    sentAt: new Date().toISOString(),
    twilioSid: result.sid,
    error: result.error,
  };
  store.addSmsLog(log);
  return log;
}
