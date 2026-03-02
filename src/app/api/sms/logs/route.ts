import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  const logs = store.getSmsLogs();
  return NextResponse.json(logs);
}
