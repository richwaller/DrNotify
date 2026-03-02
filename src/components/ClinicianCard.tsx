"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { Appointment, Clinician } from "@/types";
import { Avatar } from "@/components/Avatar";
import {
  cumulativeDelayMinutes,
  currentDurationMinutes,
  formatDelay,
} from "@/lib/delayEngine";

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

interface ClinicianCardProps {
  clinician: Clinician;
  appointments: Appointment[];
  onStart: (id: string) => void;
  onEnd: (id: string) => void;
  safetyBufferMinutes: number;
  variantIndex?: number;
  /** When set, clock is display-only and this time is used for delay/duration. */
  displayTime?: Date;
  /** When set, show this delay (min) instead of computed (display-only). */
  delayOverrideMinutes?: number;
}

export function ClinicianCard({
  clinician,
  appointments,
  onStart,
  onEnd,
  safetyBufferMinutes: _safetyBufferMinutes,
  variantIndex: _variantIndex = 0,
  displayTime: displayTimeProp,
  delayOverrideMinutes,
}: ClinicianCardProps) {
  const [liveNow, setLiveNow] = useState(() => new Date());
  const now = displayTimeProp ?? liveNow;

  const clinicianAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.clinicianId === clinician.id)
        .sort(
          (a, b) =>
            new Date(a.scheduledStart).getTime() -
            new Date(b.scheduledStart).getTime()
        ),
    [appointments, clinician.id]
  );

  useEffect(() => {
    if (displayTimeProp != null) return;
    const interval = setInterval(() => setLiveNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, [displayTimeProp]);

  const delay =
    delayOverrideMinutes !== undefined
      ? delayOverrideMinutes
      : cumulativeDelayMinutes(now, appointments, clinician.id);
  const current = clinicianAppointments.find(
    (a) => a.actualStart && !a.actualEnd
  );
  const currentDuration = current
    ? currentDurationMinutes(current, now)
    : null;

  return (
    <motion.div
      layout
      className="relative min-w-0 overflow-visible rounded-lg border border-gray-200 bg-white p-5 shadow-card-soft"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
    >
      <span
        className={`absolute -right-1 -top-1 z-10 inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-medium tabular-nums whitespace-nowrap shadow-md ${
          delay <= 0
            ? "bg-[#b8e0c8] text-[#0d5c2e]"
            : "bg-[#f28c88] text-[#8b2a26]"
        }`}
      >
        {formatDelay(delay)}
      </span>
      <div className="flex items-center gap-3 pr-2">
        <Avatar clinician={clinician} size="lg" className="flex-shrink-0" />
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900">{clinician.name}</h3>
          {clinician.title && (
            <p className="text-sm text-gray-500">{clinician.title}</p>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {current ? (
          <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Current patient
            </p>
            <p className="font-medium text-gray-900">{current.patient.name}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
              <span>Scheduled: {formatTime(current.scheduledStart)}</span>
              <span>Started: {formatTime(current.actualStart!)}</span>
              <span className="tabular-nums font-medium">
                Duration: {currentDuration ?? 0} min
              </span>
            </div>
            <div className="mt-3">
              <motion.button
                onClick={() => onEnd(current.id)}
                className="rounded-lg bg-[#f28c88] px-4 py-2 text-sm font-medium text-white shadow-card-soft transition hover:opacity-90"
                animate={{
                  opacity: [1, 0.7, 1],
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    "0 2px 8px rgba(242, 140, 136, 0.4)",
                    "0 4px 20px rgba(242, 140, 136, 0.7)",
                    "0 2px 8px rgba(242, 140, 136, 0.4)",
                  ],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1,
                  ease: "easeInOut",
                }}
              >
                End Appointment
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/30 p-4 text-center text-sm text-gray-500">
            Waiting to start
          </div>
        )}

        {!current &&
          clinicianAppointments.find((a) => !a.actualStart) && (
            <div className="flex flex-wrap gap-2">
              {clinicianAppointments
                .filter((a) => !a.actualStart)
                .slice(0, 1)
                .map((apt) => (
                  <motion.button
                    key={apt.id}
                    onClick={() => onStart(apt.id)}
                    className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-card-soft transition hover:bg-primary-700"
                    animate={{ opacity: [1, 0.88, 1] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                  >
                    Start Appointment — {apt.patient.name}
                  </motion.button>
                ))}
            </div>
          )}
      </div>
    </motion.div>
  );
}
