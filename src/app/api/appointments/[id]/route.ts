import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await _req.json();
  const appointment = store.getAppointment(id);
  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }
  const patch: Record<string, unknown> = {};
  if (body.actualStart !== undefined) patch.actualStart = body.actualStart;
  if (body.actualEnd !== undefined) patch.actualEnd = body.actualEnd;
  store.updateAppointment(id, patch as { actualStart?: string | null; actualEnd?: string | null });
  const updated = store.getAppointment(id);
  return NextResponse.json(updated);
}
