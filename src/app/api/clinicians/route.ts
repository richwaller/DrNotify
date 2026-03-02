import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  const clinicians = store.getClinicians();
  return NextResponse.json(clinicians);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = body.name as string;
    const title = body.title as string | undefined;
    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }
    const clinician = store.addClinician({ name: name.trim(), title: title?.trim() });
    return NextResponse.json(clinician);
  } catch {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400 }
    );
  }
}
