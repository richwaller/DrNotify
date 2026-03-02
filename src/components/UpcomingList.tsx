"use client";

import { useMemo, Fragment } from "react";
import { motion } from "framer-motion";
import type { Appointment, Clinician } from "@/types";
import { revisedArrivalTime } from "@/lib/delayEngine";

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** Green tick: SMS sent. Grey x: not sent. Tooltip uses text schedule from Settings. */
function SmsStatusIcon({
  sent,
  textScheduleMinutesAhead,
}: {
  sent: boolean;
  textScheduleMinutesAhead?: number;
}) {
  const scheduleText =
    textScheduleMinutesAhead != null
      ? `Text schedule: ${textScheduleMinutesAhead} min before appointment`
      : "";
  const title = sent
    ? `SMS sent${scheduleText ? ` (${scheduleText})` : ""}`
    : `SMS not sent${scheduleText ? ` — sends ${scheduleText}` : ""}`;

  if (sent) {
    return (
      <span
        className="inline-flex shrink-0 text-green-600"
        title={title}
        aria-label="SMS sent"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="inline-flex shrink-0 text-gray-400"
      title={title}
      aria-label="SMS not sent"
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </span>
  );
}

interface UpcomingListProps {
  appointments: Appointment[];
  clinicians: Clinician[];
  smsLogs: { appointmentId: string; status: string }[];
  safetyBufferMinutes: number;
  /** When set, use this time for "upcoming" filter (e.g. demo display time). */
  nowOverride?: Date;
  /** When set, revised arrival times use these delays (clinicianId -> minutes) instead of computed. */
  clinicianDelayOverrides?: Record<string, number>;
  /** Minutes before appointment to send text (from Settings → Thresholds). Used for tooltip/context. */
  textScheduleMinutesAhead?: number;
}

export function UpcomingList({
  appointments,
  clinicians,
  smsLogs,
  safetyBufferMinutes,
  nowOverride,
  clinicianDelayOverrides,
  textScheduleMinutesAhead,
}: UpcomingListProps) {
  const upcoming = useMemo(() => {
    const now = nowOverride ?? new Date();
    return appointments
      .filter((a) => !a.actualStart && new Date(a.scheduledStart) >= now)
      .sort(
        (a, b) =>
          new Date(a.scheduledStart).getTime() -
          new Date(b.scheduledStart).getTime()
      )
      .slice(0, 20);
  }, [appointments, nowOverride]);

  if (upcoming.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-lg border border-gray-200 bg-white p-8 text-center shadow-card-soft"
      >
        <p className="text-gray-500">No upcoming appointments</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-card-soft"
    >
      {/* Single grid so header and row columns share widths — revised time stays under "Revised Appointment" */}
      <div className="grid grid-cols-[1fr_minmax(7rem,auto)_auto] gap-x-4 items-center">
        {/* Header row */}
        <h2 className="font-semibold text-gray-900 px-5 py-3 border-b border-gray-200 bg-gray-50/50">
          Upcoming Patients
        </h2>
        <span className="text-xs font-medium text-gray-500 px-5 py-3 border-b border-gray-200 bg-gray-50/50 text-center">
          Revised Appointment
        </span>
        <span
          className="text-xs font-medium text-gray-500 px-5 py-3 border-b border-gray-200 bg-gray-50/50 shrink-0 w-16 text-center"
          title={textScheduleMinutesAhead != null ? `Text schedule: ${textScheduleMinutesAhead} min before` : undefined}
        >
          SMS Sent
        </span>
        {/* Data rows — same grid, so columns align with header */}
        {upcoming.map((apt) => {
          const clinician = clinicians.find((c) => c.id === apt.clinicianId);
          const delayOverride = clinicianDelayOverrides?.[apt.clinicianId];
          const revised = revisedArrivalTime(
            apt,
            appointments,
            safetyBufferMinutes,
            delayOverride
          );
          const sms = smsLogs.find((l) => l.appointmentId === apt.id);
          return (
            <Fragment key={apt.id}>
              <div className="min-w-0 px-5 py-3 border-b border-gray-100">
                <p className="font-medium text-gray-900 truncate">{apt.patient.name}</p>
                <p className="text-sm text-gray-500 truncate">
                  {clinician?.name} · {formatTime(apt.scheduledStart)}
                </p>
              </div>
              <span className="text-sm text-gray-600 whitespace-nowrap px-5 py-3 border-b border-gray-100 text-center min-w-0">
                {formatTime(revised)}
              </span>
              <span className="shrink-0 px-5 py-3 border-b border-gray-100 w-16 flex justify-center">
                <SmsStatusIcon
                  sent={Boolean(sms && (sms.status === "sent" || sms.status === "delivered"))}
                  textScheduleMinutesAhead={textScheduleMinutesAhead}
                />
              </span>
            </Fragment>
          );
        })}
      </div>
    </motion.div>
  );
}
