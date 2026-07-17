/**
 * Demo wall-clock helpers.
 *
 * Why UTC: mock appointments are built on the server (Vercel = UTC). The demo
 * "now" used to be built with the browser's local `setHours`, so in Australia
 * (UTC+10) a 09:33 UTC start vs a 09:45 local "now" produced ~−600 min durations.
 * Using UTC for both generation and display keeps the sandbox and Vercel identical.
 */

export function demoTodayAt(hour: number, minute: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      hour,
      minute,
      0,
      0
    )
  );
}

export function demoTodayAtISO(hour: number, minute: number): string {
  return demoTodayAt(hour, minute).toISOString();
}

/** Fixed demo "now" — mid-morning clinic day. */
export function getDemoDisplayTime(): Date {
  return demoTodayAt(9, 45);
}

export function formatDemoTime(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

export function formatDemoDateWithTime(d: Date): string {
  const weekday = d.toLocaleDateString("en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
  const day = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    timeZone: "UTC",
  });
  const month = d.toLocaleDateString("en-GB", {
    month: "short",
    timeZone: "UTC",
  });
  const year = d.toLocaleDateString("en-GB", {
    year: "numeric",
    timeZone: "UTC",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${weekday}, ${day}/${month}/${year}, ${time}`;
}

/** SMS-friendly time e.g. "10:25am" — demo times stay on the UTC wall-clock. */
export function formatDemoTimeForSms(iso: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).formatToParts(d);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "0";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const dayPeriod = (parts.find((p) => p.type === "dayPeriod")?.value ?? "am").toLowerCase();
  return `${hour}:${minute}${dayPeriod}`;
}
