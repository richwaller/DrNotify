"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { ClinicianCard } from "@/components/ClinicianCard";
import { UpcomingList } from "@/components/UpcomingList";
import { WorkflowExplainer } from "@/components/WorkflowExplainer";
import { currentClinicianDelayMinutes } from "@/lib/scheduleProjection";

function formatDateWithTime(d: Date): string {
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
  const day = d.toLocaleDateString("en-GB", { day: "2-digit" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const year = d.toLocaleDateString("en-GB", { year: "numeric" });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${weekday}, ${day}/${month}/${year}, ${time}`;
}

/** Fixed display time for demo: today 09:45 (clock and delays are display-only). */
const DEMO_DISPLAY_TIME = (() => {
  const d = new Date();
  d.setHours(9, 45, 0, 0);
  return d;
})();

/** Mock stats for avg appointment today and vs 30-day (replace with real data later). */
const MOCK_AVG_APPOINTMENT_TODAY_MIN = 23;
const MOCK_DURATION_CHANGE_VS_30_DAY_MIN = -3.3;

export default function TodayPage() {
  const {
    appointments,
    clinicians,
    settings,
    fetchSmsLogs,
    startAppointment,
    endAppointment,
    sendSms,
  } = useStore();
  const [sending, setSending] = useState(false);
  const displayTime = useMemo(() => new Date(DEMO_DISPLAY_TIME.getTime()), []);

  const safetyBuffer = settings?.safetyBufferMinutes ?? 5;
  const notifyThreshold = settings?.delayNotificationThresholdMinutes ?? 10;
  const notifyLead = settings?.notifyLeadMinutes ?? 45;

  // Current running delay per clinician comes from the projection engine.
  const clinicianDelays = useMemo(
    () =>
      clinicians.reduce<Record<string, number>>(
        (acc, c) => ({
          ...acc,
          [c.id]: currentClinicianDelayMinutes(appointments, c.id, displayTime),
        }),
        {}
      ),
    [clinicians, appointments, displayTime]
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <p className="text-sm text-gray-500 mb-6 tabular-nums">
        {formatDateWithTime(displayTime)}
      </p>

      <WorkflowExplainer
        thresholdMinutes={notifyThreshold}
        leadMinutes={notifyLead}
      />

      <section className="mb-8 flex items-center gap-4 flex-wrap">
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-card-soft">
          <p className="text-2xl font-bold text-gray-900 tabular-nums">
            {MOCK_AVG_APPOINTMENT_TODAY_MIN} min
          </p>
          <p className="text-sm font-medium text-gray-500">
            Avg. appointment today
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-card-soft">
          <p className="text-2xl font-bold text-gray-900 tabular-nums">
            {MOCK_DURATION_CHANGE_VS_30_DAY_MIN > 0 ? (
              <span className="text-red-700">+{MOCK_DURATION_CHANGE_VS_30_DAY_MIN.toFixed(1)} min</span>
            ) : MOCK_DURATION_CHANGE_VS_30_DAY_MIN < 0 ? (
              <span className="text-green-700">{MOCK_DURATION_CHANGE_VS_30_DAY_MIN.toFixed(1)} min</span>
            ) : (
              "0 min"
            )}
          </p>
          <p className="text-sm font-medium text-gray-500">
            vs 30-day avg
          </p>
        </div>
        {settings?.smsEnabled && (
          <button
            onClick={async () => {
              setSending(true);
              await sendSms();
              await fetchSmsLogs();
              setSending(false);
            }}
            disabled={sending}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-card-soft hover:bg-gray-50 disabled:opacity-50"
          >
            {sending ? "Sending…" : "Send SMS updates"}
          </button>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
          Clinicians
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clinicians.map((c, i) => (
            <ClinicianCard
              key={c.id}
              clinician={c}
              appointments={appointments}
              onStart={startAppointment}
              onEnd={endAppointment}
              safetyBufferMinutes={safetyBuffer}
              variantIndex={i}
              displayTime={displayTime}
              delayOverrideMinutes={clinicianDelays[c.id] ?? 0}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
          Upcoming Patients
        </h2>
        <UpcomingList
          appointments={appointments}
          clinicians={clinicians}
          now={displayTime}
          safetyBufferMinutes={safetyBuffer}
          thresholdMinutes={notifyThreshold}
          leadMinutes={notifyLead}
        />
      </section>
    </div>
  );
}
