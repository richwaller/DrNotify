"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { defaultSmsDelayTemplate } from "@/lib/mockData";

export default function SettingsPage() {
  const { settings, saveSettings, fetchSettings } = useStore();
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [twilioAccountSid, setTwilioAccountSid] = useState("");
  const [twilioAuthToken, setTwilioAuthToken] = useState("");
  const [twilioFromNumber, setTwilioFromNumber] = useState("");
  const [delayThreshold, setDelayThreshold] = useState(10);
  const [safetyBuffer, setSafetyBuffer] = useState(5);
  const [notifyLeadMinutes, setNotifyLeadMinutes] = useState(45);
  const [smsDelayTemplate, setSmsDelayTemplate] = useState(defaultSmsDelayTemplate);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings === null) void fetchSettings();
  }, [settings, fetchSettings]);

  useEffect(() => {
    if (settings) {
      setSmsEnabled(settings.smsEnabled);
      setTwilioAccountSid(settings.twilioAccountSid);
      setTwilioAuthToken(settings.twilioAuthToken);
      setTwilioFromNumber(settings.twilioFromNumber);
      setDelayThreshold(settings.delayNotificationThresholdMinutes);
      setSafetyBuffer(settings.safetyBufferMinutes);
      setNotifyLeadMinutes(settings.notifyLeadMinutes ?? 45);
      setSmsDelayTemplate(settings.smsDelayTemplate ?? defaultSmsDelayTemplate);
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    await saveSettings({
      smsEnabled,
      twilioAccountSid,
      twilioAuthToken,
      twilioFromNumber,
      delayNotificationThresholdMinutes: delayThreshold,
      safetyBufferMinutes: safetyBuffer,
      notifyLeadMinutes: notifyLeadMinutes,
      smsDelayTemplate: smsDelayTemplate || undefined,
    });
    setSaving(false);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <p className="text-sm text-gray-500 mb-6">SMS and delay thresholds</p>

      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="space-y-6"
      >
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-card-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">SMS notifications</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Send updates to patients when running behind automatically
              </p>
            </div>
            <button
              role="switch"
              aria-checked={smsEnabled}
              onClick={() => setSmsEnabled((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                smsEnabled ? "bg-primary-600" : "bg-gray-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
                  smsEnabled ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4 shadow-card-soft">
          <h2 className="font-semibold text-gray-900">Twilio</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account SID
            </label>
            <input
              type="text"
              value={twilioAccountSid}
              onChange={(e) => setTwilioAccountSid(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="AC..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Auth Token
            </label>
            <input
              type="password"
              value={twilioAuthToken}
              onChange={(e) => setTwilioAuthToken(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From number
            </label>
            <input
              type="tel"
              value={twilioFromNumber}
              onChange={(e) => setTwilioFromNumber(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="+15551234567"
            />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4 shadow-card-soft">
          <h2 className="font-semibold text-gray-900">SMS message (running behind)</h2>
          <p className="text-sm text-gray-500">
            Edit the message sent when the clinic is running behind. Use:{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Title}"}</code>,{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Last Name}"}</code>,{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Dr Name}"}</code>,{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Current Delay Time}"}</code>,{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Adjusted Appointment Time}"}</code>,{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">{"{Clinic Name}"}</code>
          </p>
          <textarea
            value={smsDelayTemplate}
            onChange={(e) => setSmsDelayTemplate(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 font-mono text-sm"
            placeholder={defaultSmsDelayTemplate}
          />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4 shadow-card-soft">
          <h2 className="font-semibold text-gray-900">Thresholds</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notify when a patient&apos;s projected wait exceeds
            </label>
            <p className="text-xs text-gray-500 mb-1.5">
              Based on the day projection, not a flat clinic-wide delay.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={999}
                value={delayThreshold}
                onChange={(e) => setDelayThreshold(Number(e.target.value))}
                className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-600">minutes</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Safety Buffer (have patients arrive at least this many minutes before)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={30}
                value={safetyBuffer}
                onChange={(e) => setSafetyBuffer(Number(e.target.value))}
                className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-600">minutes</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notify lead time (send this many minutes before the original appointment)
            </label>
            <p className="text-xs text-gray-500 mb-1.5">
              Only patients whose projected wait exceeds the threshold above are texted.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={15}
                max={240}
                value={notifyLeadMinutes}
                onChange={(e) => setNotifyLeadMinutes(Number(e.target.value))}
                className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-600">minutes</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-card-soft hover:bg-primary-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </motion.div>
    </div>
  );
}
