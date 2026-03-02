import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  const trends = store.getTrends();
  return NextResponse.json(trends);
}
