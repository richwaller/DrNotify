import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import type { Settings } from "@/types";

export async function GET() {
  const settings = store.getSettings();
  return NextResponse.json(settings);
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as Partial<Settings>;
  store.setSettings(body);
  return NextResponse.json(store.getSettings());
}
