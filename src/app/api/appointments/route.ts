import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  const appointments = store.getAppointments();
  return NextResponse.json(appointments);
}
