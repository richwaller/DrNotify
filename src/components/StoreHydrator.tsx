"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import type { Appointment, Clinician, Settings, SmsLog } from "@/types";
import type { DayTrend, ClinicianTrend } from "@/types";

export type InitialDashboardData = {
  appointments: Appointment[];
  clinicians: Clinician[];
  settings: Settings;
  smsLogs: SmsLog[];
  trends: { days: DayTrend[]; clinicians: ClinicianTrend[] };
};

/**
 * Seeds store with server data (so mock clinicians/schedule show immediately), then
 * fetches to stay in sync after mutations.
 */
export function StoreHydrator(props: { initialData?: InitialDashboardData | null }) {
  const { initialData } = props;
  const hydrated = useRef(false);
  const {
    setAppointments,
    setClinicians,
    setSettings,
    setSmsLogs,
    setTrends,
    fetchAppointments,
    fetchClinicians,
    fetchSettings,
    fetchSmsLogs,
    fetchTrends,
  } = useStore();

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    if (initialData) {
      setAppointments(initialData.appointments);
      setClinicians(initialData.clinicians);
      setSettings(initialData.settings);
      setSmsLogs(initialData.smsLogs);
      setTrends(initialData.trends);
    }

    void Promise.all([
      fetchAppointments(),
      fetchClinicians(),
      fetchSettings(),
      fetchSmsLogs(),
      fetchTrends(),
    ]);
  }, [
    initialData,
    setAppointments,
    setClinicians,
    setSettings,
    setSmsLogs,
    setTrends,
    fetchAppointments,
    fetchClinicians,
    fetchSettings,
    fetchSmsLogs,
    fetchTrends,
  ]);

  return null;
}
