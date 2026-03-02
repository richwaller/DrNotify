import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { evaluateAndSendSms } from "@/lib/sms";

/**
 * POST /api/sms/send
 * Body: { appointmentId: string } or empty to check all upcoming appointments.
 * Evaluates delay and sends SMS if threshold crossed or on time (once per appointment).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const appointmentId = body.appointmentId as string | undefined;
    const clinicians = store.getClinicians();
    const appointments = store.getAppointments();
    const now = new Date();

    const toCheck = appointmentId
      ? appointments.filter((a) => a.id === appointmentId)
      : appointments.filter((a) => !a.actualStart && new Date(a.scheduledStart) > now);

    const logs: Awaited<ReturnType<typeof evaluateAndSendSms>>[] = [];
    for (const apt of toCheck) {
      const clinician = clinicians.find((c) => c.id === apt.clinicianId);
      const log = await evaluateAndSendSms(apt, clinician?.name ?? "Your clinician");
      if (log) logs.push(log);
    }
    return NextResponse.json({ sent: logs.length, logs });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Send failed" },
      { status: 500 }
    );
  }
}
