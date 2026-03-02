"use client";

import { useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import { Avatar } from "@/components/Avatar";
import { useStore } from "@/store/useStore";

function formatDate(d: string): string {
  const date = new Date(d);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function TrendsPage() {
  const { trends, fetchTrends } = useStore();

  useEffect(() => {
    if (trends === null) void fetchTrends();
  }, [trends, fetchTrends]);

  if (!trends) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="h-64 bg-gray-100 rounded-lg" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-100 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const { days, clinicians } = trends;
  const chartData = days.map((d) => ({
    date: d.date,
    label: formatDate(d.date),
    delay: d.averageDelayMinutes,
    duration: d.averageAppointmentDurationMinutes,
  }));

  const avgDelay =
    days.length > 0
      ? (
          days.reduce((s, d) => s + d.averageDelayMinutes, 0) / days.length
        ).toFixed(1)
      : "—";
  const avgDuration =
    days.length > 0
      ? (
          days.reduce((s, d) => s + d.averageAppointmentDurationMinutes, 0) /
          days.length
        ).toFixed(1)
      : "—";
  const pctOver15 =
    days.length > 0
      ? (
          days.reduce((s, d) => s + d.percentDaysOver15MinDelay, 0) /
          days.length
        ).toFixed(0)
      : "—";

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <p className="text-sm text-gray-500 mb-6">Last 30 days</p>

      <motion.section
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-card-soft flex flex-col items-center text-center">
          <p className="text-2xl font-bold text-gray-900">{avgDelay}</p>
          <p className="text-sm font-medium text-gray-500 mt-1">Avg. delay (min)</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-card-soft flex flex-col items-center text-center">
          <p className="text-2xl font-bold text-gray-900">{avgDuration}</p>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Avg. appointment (min)
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-card-soft flex flex-col items-center text-center">
          <p className="text-2xl font-bold text-gray-900">{pctOver15}</p>
          <p className="text-sm font-medium text-gray-500 mt-1">
            % days &gt;15 min behind
          </p>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="rounded-lg border border-gray-200 bg-white p-5 mb-8 shadow-card-soft"
      >
        <h2 className="font-semibold text-gray-900 mb-4">
          Delay trend over time
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12 }}
                stroke="#6b7280"
                label={{ value: "Date", position: "insideBottom", offset: -10, style: { fontSize: 12 } }}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#6b7280"
                label={{ value: "Delay (minutes)", angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [`${value} min`, "Delay"]}
                labelFormatter={(label) => label}
              />
              <Line
                type="monotone"
                dataKey="delay"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ fill: "#2563eb", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-card-soft"
      >
        <div className="border-b border-gray-200 bg-gray-50/50 px-5 py-3">
          <h2 className="font-semibold text-gray-900">
            By clinician (30-day avg)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-5 py-3 text-left">Clinician</th>
                <th className="px-5 py-3 text-center">Delay (min)</th>
                <th className="px-5 py-3 text-center">Median delay (min)</th>
                <th className="px-5 py-3 text-center">Length (min)</th>
                <th className="px-5 py-3 text-center">% &gt;15 min</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.map((c, i) => (
                <tr
                  key={c.clinicianId}
                  className={`border-b border-gray-100 ${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50/60"
                  }`}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        clinician={{ id: c.clinicianId, name: c.clinicianName }}
                        size="md"
                      />
                      <span className="font-medium text-gray-900">
                        {c.clinicianName}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center text-gray-900 tabular-nums">
                    {c.averageDelayMinutes}
                  </td>
                  <td className="px-5 py-4 text-center text-gray-900 tabular-nums">
                    {c.medianDelayMinutes}
                  </td>
                  <td className="px-5 py-4 text-center text-gray-900 tabular-nums">
                    {c.averageAppointmentDurationMinutes}
                  </td>
                  <td className="px-5 py-4 text-center text-gray-900 tabular-nums">
                    {c.percentDaysOver15MinDelay}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </div>
  );
}
