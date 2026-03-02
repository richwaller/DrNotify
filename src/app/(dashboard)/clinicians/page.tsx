"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Avatar } from "@/components/Avatar";
import { useStore } from "@/store/useStore";
import { cumulativeDelayMinutes, formatDelay } from "@/lib/delayEngine";

/** Match Today page: display-only delays for first 3 clinicians (13, 21, 5 min). */
const DEMO_CLINICIAN_DELAYS = [13, 21, 5];

/** Fixed display time (today 09:15) for consistent demo. */
const DEMO_DISPLAY_TIME = (() => {
  const d = new Date();
  d.setHours(9, 15, 0, 0);
  return d;
})();

export default function CliniciansPage() {
  const { clinicians, appointments, addClinician } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const now = useMemo(() => new Date(DEMO_DISPLAY_TIME.getTime()), []);
  const withDelay = useMemo(
    () =>
      clinicians.map((c, i) => {
        const computed = cumulativeDelayMinutes(now, appointments, c.id);
        const delay = DEMO_CLINICIAN_DELAYS[i] ?? computed;
        return {
          ...c,
          delay,
          current: appointments.find(
            (a) => a.clinicianId === c.id && a.actualStart && !a.actualEnd
          ),
        };
      }),
    [clinicians, appointments, now]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setAdding(true);
    try {
      await addClinician(name.trim(), title.trim() || undefined);
      setModalOpen(false);
      setName("");
      setTitle("");
    } catch {
      setError("Failed to add clinician");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">Current status and schedule</p>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-card-soft hover:bg-primary-700 transition-colors"
        >
          Add a clinician
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => !adding && setModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 mb-4">Add a clinician</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  placeholder="Dr. Jane Smith"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title (optional)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  placeholder="GP"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Profile picture (optional)</label>
                <button
                  type="button"
                  onClick={() => {
                    // Dummy: future upload
                    window.alert("Profile picture upload coming soon.");
                  }}
                  className="w-full rounded-lg border border-gray-200 border-dashed bg-gray-50 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Upload profile pic</span>
                </button>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="border-t border-gray-100 pt-4 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    // Dummy: future API to link clinician schedule from booking software
                    window.alert("Booking software link coming soon. This will connect the clinician’s schedule so it can be displayed in DrNotify.");
                  }}
                  className="w-full rounded-lg border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Link booking software</span>
                  <span className="text-primary-500" aria-hidden>↗</span>
                </button>
                <p className="text-xs text-gray-500 mt-1.5 text-center">
                  Connect their schedule so it appears in DrNotify
                </p>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => !adding && setModalOpen(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                >
                  {adding ? "Adding…" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {withDelay.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, delay: i * 0.02 }}
            className="rounded-lg border border-gray-200 bg-white p-5 flex items-center justify-between shadow-card-soft"
          >
            <div className="flex items-center gap-3">
              <Avatar clinician={c} size="lg" />
              <div>
                <h2 className="font-semibold text-gray-900 whitespace-nowrap">{c.name}</h2>
                {c.title && (
                  <p className="text-sm text-gray-500">{c.title}</p>
                )}
                {c.current && (
                  <p className="text-sm text-gray-600 mt-1">
                    With {c.current.patient.name}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span
                className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-medium tabular-nums whitespace-nowrap min-w-[5rem] justify-center ${
                  c.delay <= 0
                    ? "bg-[#b8e0c8] text-[#0d5c2e]"
                    : "bg-[#f28c88] text-[#8b2a26]"
                }`}
              >
                {formatDelay(c.delay)}
              </span>
              <Link
                href="/"
                className="text-sm font-medium text-primary-600 hover:text-primary-700 rounded-lg px-3 py-1.5 hover:bg-primary-50 transition-colors"
              >
                View today →
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
