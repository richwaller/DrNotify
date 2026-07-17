"use client";

import { APPOINTMENT_TYPES } from "@/lib/appointmentTypes";

/**
 * Prototype explainer shown on the Today page so the dev team can see the
 * intended workflow at a glance. Not part of the production UI.
 */
export function WorkflowExplainer({
  thresholdMinutes,
  leadMinutes,
}: {
  thresholdMinutes: number;
  leadMinutes: number;
}) {
  const steps = [
    {
      title: "1 · Learn durations",
      body: "Each appointment type has a modelled duration from history — per clinician. This differs from the booked slot length.",
    },
    {
      title: "2 · Project the day",
      body: "We roll each clinician's day forward from now using those durations, so every upcoming patient gets a realistic time they'll be seen.",
    },
    {
      title: "3 · Notify who's affected",
      body: `If a patient's projected wait is more than ${thresholdMinutes} min, we text them ${leadMinutes} min before their original time with a revised arrival — they plan their own travel.`,
    },
  ];

  return (
    <div className="mb-8 rounded-xl border border-primary-200 bg-primary-50/50 p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          Prototype
        </span>
        <h2 className="text-sm font-semibold text-primary-900">
          Predictive delay notifications — how it works
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {steps.map((s) => (
          <div key={s.title} className="rounded-lg bg-white/70 p-3">
            <p className="text-xs font-semibold text-primary-800 mb-1">{s.title}</p>
            <p className="text-xs leading-relaxed text-gray-600">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-gray-500 mr-1">
          Appointment types (modelled vs booked):
        </span>
        {Object.values(APPOINTMENT_TYPES).map((t) => (
          <span
            key={t.id}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${t.colorClass}`}
            title={`${t.label}: modelled ~${t.learnedDurationMinutes} min, booked ${t.scheduledDurationMinutes} min`}
          >
            {t.shortLabel}
            <span className="tabular-nums opacity-70">
              ~{t.learnedDurationMinutes}/{t.scheduledDurationMinutes}m
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
