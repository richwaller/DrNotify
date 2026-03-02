# DrNotify

**Lightweight scheduling intelligence for small and medium medical practices.**

DrNotify is not a full EHR or booking system. It is an overlay that sits alongside your existing scheduling: start/stop appointments, track real-time delay, and automatically notify patients by SMS when the clinic is running behind or on time.

---

## Product positioning

- **Who it’s for:** Practice managers, small clinic owners, 2–8 clinicians.
- **What it does:** Live session control, delay engine, revised arrival times, SMS updates, and simple trend insights.
- **Design:** Calm, minimal, medical-grade. No onboarding; the interface is self-explanatory.

---

## Folder structure

```
DrNotify/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (dashboard)/       # Layout group: sidebar + main
│   │   │   ├── layout.tsx     # Sidebar + main content area
│   │   │   ├── page.tsx       # Today (default view)
│   │   │   ├── clinicians/    # Clinicians list
│   │   │   ├── trends/        # Trends & insights (Recharts)
│   │   │   └── settings/      # SMS + thresholds
│   │   ├── api/               # API routes (mock backend)
│   │   │   ├── appointments/  # GET all, PATCH [id] (start/end)
│   │   │   ├── clinicians/    # GET
│   │   │   ├── trends/        # GET
│   │   │   ├── settings/      # GET, PATCH
│   │   │   └── sms/           # POST send, GET logs
│   │   ├── layout.tsx         # Root layout (font, body)
│   │   └── globals.css        # Tailwind + CSS variables
│   ├── components/            # UI components
│   │   ├── Sidebar.tsx
│   │   ├── DelayBadge.tsx
│   │   ├── ClinicianCard.tsx
│   │   └── UpcomingList.tsx
│   ├── lib/                   # Core logic & data
│   │   ├── delayEngine.ts     # Delay calculation (see below)
│   │   ├── mockData.ts        # Demo clinicians & appointments
│   │   ├── store.ts           # In-memory backend store
│   │   └── sms.ts             # Twilio SMS + message templates
│   ├── store/
│   │   └── useStore.ts        # Zustand client store + API calls
│   └── types/
│       └── index.ts           # Shared TypeScript types
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## How to run locally

```bash
cd DrNotify
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Default view is **Today**.

---

## Twilio configuration

1. Create a [Twilio](https://www.twilio.com) account and get:
   - **Account SID**
   - **Auth Token**
   - A **phone number** (for sending SMS)

2. In the app: go to **Settings** → turn on **SMS notifications** → paste Account SID, Auth Token, and From number → **Save settings**.

3. SMS behavior:
   - **Running behind:** When practice delay exceeds the “Notify when delay exceeds” threshold (default 10 min), an SMS is sent with revised arrival time. Sent only once per threshold crossing to avoid spamming.
   - **On time:** “On time” SMS can be sent once per appointment when the practice is on time.
   - Messages are logged under the API and reflected in the UI (e.g. “SMS sent” in the upcoming list).

---

## Delay calculation logic

- **Per-slot delay at start:** `actualStart - scheduledStart` (minutes). How late the clinician started that slot.
- **Cumulative delay (per clinician):** For each appointment that has started, we add:
  - If the appointment has **ended:** `actualEnd - scheduledEnd` (minutes).
  - If the appointment is **in progress:** `now - scheduledEnd` (minutes).
  So cumulative delay = sum of (end time vs scheduled end) for all started slots.
- **Practice-level delay (Today badge):** Maximum of all clinicians’ cumulative delays.
- **Revised arrival time:** For an upcoming appointment, we take the scheduled start and add the **cumulative delay at the start of that slot** (i.e. delay from all prior slots for that clinician). We then subtract the **safety buffer** (e.g. 5 minutes) so we never advise arriving less than that many minutes before the revised time.

---

## Tech stack

- **React 18** + **TypeScript**
- **Next.js 14** (App Router, API routes)
- **Tailwind CSS**
- **Framer Motion** (animations)
- **Recharts** (trends)
- **Zustand** (client state)
- **Twilio** (SMS)
- Mock backend: in-memory store in `src/lib/store.ts` (replace with a DB in production).

---

## Demo data

The app loads with 3 clinicians and one day of appointments:

- **Dr. Sarah Chen** — on time
- **Dr. James Wilson** — 12 minutes behind
- **Dr. Emma Martinez** — 28 minutes behind

Use **Start Appointment** / **End Appointment** on the Today page to change state; delay and duration update in real time.
