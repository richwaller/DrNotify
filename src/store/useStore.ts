"use client";

import { create } from "zustand";
import type { Appointment, Clinician, Settings, SmsLog } from "@/types";
import type { DayTrend, ClinicianTrend } from "@/types";

type TrendsData = { days: DayTrend[]; clinicians: ClinicianTrend[] };

interface DrNotifyState {
  appointments: Appointment[];
  clinicians: Clinician[];
  settings: Settings | null;
  smsLogs: SmsLog[];
  trends: TrendsData | null;
  setAppointments: (a: Appointment[]) => void;
  setClinicians: (c: Clinician[]) => void;
  setSettings: (s: Settings | null) => void;
  setSmsLogs: (l: SmsLog[]) => void;
  setTrends: (t: TrendsData | null) => void;
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;
  fetchAppointments: () => Promise<void>;
  fetchClinicians: () => Promise<void>;
  fetchSettings: () => Promise<void>;
  fetchSmsLogs: () => Promise<void>;
  fetchTrends: () => Promise<void>;
  addClinician: (name: string, title?: string) => Promise<Clinician>;
  startAppointment: (id: string) => Promise<void>;
  endAppointment: (id: string) => Promise<void>;
  sendSms: (appointmentId?: string) => Promise<{ sent: number }>;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
}

export const useStore = create<DrNotifyState>((set, get) => ({
  appointments: [],
  clinicians: [],
  settings: null,
  smsLogs: [],
  trends: null,

  setAppointments: (appointments) => set({ appointments }),
  setClinicians: (clinicians) => set({ clinicians }),
  setSettings: (settings) => set({ settings }),
  setSmsLogs: (smsLogs) => set({ smsLogs }),
  setTrends: (trends) => set({ trends }),

  updateAppointment: (id, patch) => {
    set((s) => ({
      appointments: s.appointments.map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    }));
  },

  fetchAppointments: async () => {
    const res = await fetch("/api/appointments");
    const data = await res.json();
    set({ appointments: data });
  },

  fetchClinicians: async () => {
    const res = await fetch("/api/clinicians");
    const data = await res.json();
    set({ clinicians: data });
  },

  fetchSettings: async () => {
    const res = await fetch("/api/settings");
    const data = await res.json();
    set({ settings: data });
  },

  fetchSmsLogs: async () => {
    const res = await fetch("/api/sms/logs");
    const data = await res.json();
    set({ smsLogs: data });
  },

  fetchTrends: async () => {
    const res = await fetch("/api/trends");
    const data = await res.json();
    set({ trends: data });
  },

  addClinician: async (name: string, title?: string) => {
    const res = await fetch("/api/clinicians", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, title }),
    });
    if (!res.ok) throw new Error("Failed to add clinician");
    const clinician = await res.json();
    await get().fetchClinicians();
    await get().fetchTrends();
    return clinician;
  },

  startAppointment: async (id) => {
    const now = new Date().toISOString();
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actualStart: now }),
    });
    if (!res.ok) throw new Error("Failed to start");
    const updated = await res.json();
    set((s) => ({
      appointments: s.appointments.map((a) => (a.id === id ? updated : a)),
    }));
  },

  endAppointment: async (id) => {
    const now = new Date().toISOString();
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actualEnd: now }),
    });
    if (!res.ok) throw new Error("Failed to end");
    const updated = await res.json();
    set((s) => ({
      appointments: s.appointments.map((a) => (a.id === id ? updated : a)),
    }));
  },

  sendSms: async (appointmentId?) => {
    const res = await fetch("/api/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appointmentId ? { appointmentId } : {}),
    });
    const data = await res.json();
    if (data.logs?.length) {
      set((s) => ({ smsLogs: [...(data.logs ?? []), ...s.smsLogs] }));
    }
    return { sent: data.sent ?? 0 };
  },

  saveSettings: async (patch) => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    set({ settings: data });
  },
}));
