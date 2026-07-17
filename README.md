# DrNotify

**Lightweight scheduling intelligence for small and medium medical practices.**

DrNotify is a plugin that sits alongside your existing scheduling: start/stop appointments, track real-time delay, and automatically notify patients by SMS when your clinic is running behind time.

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

## Prototype: predictive delay notifications (for the dev team)

> This is a **mockup of the workflow to build**, not the final implementation. The
> "learned" durations and demo schedule are hard-coded so the concept is visible.
> See it on the **Today** page (demo clock is fixed at 09:45).

**Problem being solved**

1. Patients waiting more than ~10 min in the waiting room.
2. Doctors sitting idle because patients were told to arrive too late.

**The workflow (3 steps)**

1. **Learn durations per appointment type.** Every appointment has a booking
   `appointmentType` (e.g. `standard_consult`, `script_renewal`, `results_review`,
   `complex_consult`, `new_patient`, `minor_procedure`). Each type has a
   **modelled duration** learned from history — ideally per clinician. This is
   usually different from the booked slot length (a script renewal booked as
   15 min might really take ~8 min).
   - Mockup: `src/lib/appointmentTypes.ts`
   - Production: train on this practice's actuals; fallback chain
     `(clinician + type) → (practice + type) → scheduled slot`.

2. **Project the day forward.** For each clinician we roll the day forward from
   "now" using the modelled durations, so each upcoming patient gets a realistic
   **projected time they'll be seen** and a **projected wait**
   (`projectedStart − scheduledStart`). Quick appointments let the clinician
   catch up, so downstream waits shrink.
   - Mockup: `src/lib/scheduleProjection.ts` (`projectClinicianDay`, `projectUpcoming`)

3. **Notify only affected patients.** If a patient's **projected wait is greater
   than the threshold** (default **10 min**), send **one SMS**
   **`notifyLeadMinutes` (default 45 min) before their ORIGINAL appointment
   time**. The message gives the original time + a **revised clinic arrival
   time**; it never tells the patient when to leave home (they know their own
   travel time).
   - Rule + states (`on_track` / `sent` / `scheduled`): `getNotifyDecision` in
     `src/lib/scheduleProjection.ts`
   - Send logic: `evaluateAndSendSms` in `src/lib/sms.ts`

**Demo scenario (3 clinicians @ 09:45)**

- **Dr. Chen** — on track; projected waits stay under 10 min → **no SMS**.
- **Dr. Wilson** — behind, but a `script_renewal` lets him recover; early patients
  are notified, later ones drop back under 10 min → **no SMS**.
- **Dr. Martinez** — back-to-back `complex_consult`s compound the delay; every
  downstream patient is over 10 min → **all notified**.

**Settings that drive it**

- `delayNotificationThresholdMinutes` — projected wait must be **strictly
  greater** than this to notify (default 10).
- `notifyLeadMinutes` — how long before the original time to send (default 45).
- `safetyBufferMinutes` — subtracted from projected start for the advised arrival.

**Still to build for production (not in this mockup)**

- Real duration model from historical actuals (per type + clinician).
- A **scheduler / cron** (e.g. Vercel Cron → `POST /api/sms/send`) that runs every
  few minutes and fires each patient's T-45 evaluation. Today the mockup only
  sends on the manual "Send SMS updates" button.
- Re-notify policy if the projection materially worsens after the first SMS.
- Real appointment-type mapping from the practice management system.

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

The app loads with 3 clinicians and a back-to-back morning of appointments
(demo clock fixed at 09:45) chosen to demonstrate the predictive notification
workflow above:

- **Dr. Sarah Chen** — on track; projected waits stay under the threshold.
- **Dr. James Wilson** — behind, then recovers after a script renewal.
- **Dr. Emma Martinez** — complex consults compound the delay; all downstream patients notified.

Use **Start Appointment** / **End Appointment** on the Today page to change state; delay and duration update in real time.

---

## Deploying to GitHub and Vercel

### 1. Push to GitHub

The repo is already initialized with an initial commit. To push to GitHub:

1. **Create a new repository on GitHub**
   - Go to [github.com/new](https://github.com/new).
   - Name it (e.g. `DrNotify`), leave it empty (no README, no .gitignore).
   - Click **Create repository**.

2. **Add the remote and push** (replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub username and repo name):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git branch -M main
   git push -u origin main
   ```

   If you use SSH: `git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO.git`

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (GitHub login is easiest).
2. Click **Add New** → **Project**.
3. **Import** your `DrNotify` (or your repo name) from GitHub.
4. Leave the defaults (Framework: Next.js, Root Directory: `./`, Build Command: `next build`).
5. If the app uses **Twilio or any env vars**, add them under **Environment Variables** (e.g. `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`) for Production (and Preview if you want).
6. Click **Deploy**. Vercel will build and give you a URL (e.g. `drnotify.vercel.app`).

After the first deploy, every push to `main` will trigger a new production deployment. Preview deployments are created for other branches and pull requests.
