"use client";

import { useMemo, Fragment } from "react";
import { motion } from "framer-motion";
import type { Appointment, Clinician } from "@/types";
import { getAppointmentTypeMeta } from "@/lib/appointmentTypes";
import {
  projectUpcoming,
  getNotifyDecision,
  type NotifyState,
} from "@/lib/scheduleProjection";

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** Projected-wait pill: green when on track, red when over threshold. */
function DelayPill({ minutes, over }: { minutes: number; over: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
        over ? "bg-[#f28c88] text-[#8b2a26]" : "bg-[#b8e0c8] text-[#0d5c2e]"
      }`}
    >
      {minutes <= 0 ? "On time" : `+${minutes} min`}
    </span>
  );
}

/** Notify status derived from the projection + T-lead rule. */
function NotifyStatus({
  state,
  notifyAt,
}: {
  state: NotifyState;
  notifyAt: Date;
}) {
  if (state === "on_track") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
        <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
        No SMS needed
      </span>
    );
  }
  if (state === "sent") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        SMS sent
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600"
      title="Will send automatically at this time (45 min before the original appointment)"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      Sends {formatTime(notifyAt)}
    </span>
  );
}

interface UpcomingListProps {
  appointments: Appointment[];
  clinicians: Clinician[];
  now: Date;
  safetyBufferMinutes: number;
  /** Projected wait must be strictly greater than this to notify. */
  thresholdMinutes: number;
  /** Minutes before the original appointment time to send the SMS. */
  leadMinutes: number;
}

export function UpcomingList({
  appointments,
  clinicians,
  now,
  safetyBufferMinutes,
  thresholdMinutes,
  leadMinutes,
}: UpcomingListProps) {
  const rows = useMemo(() => {
    return projectUpcoming(appointments, now)
      .slice(0, 20)
      .map((projection) => ({
        projection,
        decision: getNotifyDecision(
          projection,
          now,
          thresholdMinutes,
          leadMinutes,
          safetyBufferMinutes
        ),
      }));
  }, [appointments, now, thresholdMinutes, leadMinutes, safetyBufferMinutes]);

  if (rows.length === 0) {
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
      className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-card-soft"
    >
      <div className="grid min-w-[720px] grid-cols-[1.4fr_auto_auto_auto_auto_auto] items-center gap-x-4">
        {/* Header row */}
        {[
          "Patient",
          "Type",
          "Expected",
          "Projected wait",
          "Revised arrival",
          "Notify (T-45)",
        ].map((label, i) => (
          <span
            key={label}
            className={`text-xs font-medium uppercase tracking-wide text-gray-500 px-5 py-3 border-b border-gray-200 bg-gray-50/50 ${
              i === 0 ? "" : "text-center"
            }`}
          >
            {label}
          </span>
        ))}

        {/* Data rows */}
        {rows.map(({ projection, decision }) => {
          const apt = projection.appointment;
          const clinician = clinicians.find((c) => c.id === apt.clinicianId);
          const typeMeta = getAppointmentTypeMeta(apt.appointmentType);
          const over = decision.state !== "on_track";
          return (
            <Fragment key={apt.id}>
              <div className="min-w-0 px-5 py-3 border-b border-gray-100">
                <p className="font-medium text-gray-900 truncate">{apt.patient.name}</p>
                <p className="text-sm text-gray-500 truncate">
                  {clinician?.name} · booked {formatTime(projection.scheduledStart)}
                </p>
              </div>

              <div className="px-5 py-3 border-b border-gray-100 flex justify-center">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${typeMeta.colorClass}`}
                >
                  {typeMeta.shortLabel}
                </span>
              </div>

              <div className="px-5 py-3 border-b border-gray-100 text-center whitespace-nowrap">
                <span className="text-sm font-medium text-gray-900 tabular-nums">
                  ~{projection.expectedDurationMinutes} min
                </span>
                <span className="block text-xs text-gray-400 tabular-nums">
                  booked {typeMeta.scheduledDurationMinutes}
                </span>
              </div>

              <div className="px-5 py-3 border-b border-gray-100 flex justify-center">
                <DelayPill minutes={projection.projectedDelayMinutes} over={over} />
              </div>

              <div className="px-5 py-3 border-b border-gray-100 text-center whitespace-nowrap">
                <span className="text-sm text-gray-900 tabular-nums">
                  {formatTime(decision.recommendedArrival)}
                </span>
              </div>

              <div className="px-5 py-3 border-b border-gray-100 flex justify-center">
                <NotifyStatus state={decision.state} notifyAt={decision.notifyAt} />
              </div>
            </Fragment>
          );
        })}
      </div>
    </motion.div>
  );
}
