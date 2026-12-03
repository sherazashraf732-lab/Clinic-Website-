import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError } from "@/lib/api/http";

// TODO(backend): replace with real EHR/scheduling (e.g. Athena, DrChrono, NextGen)
// and email provider. Keep the response shape: { data: TimeSlot[] }.

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId") ?? "any";
    const date = searchParams.get("date") ?? "";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "A valid date (YYYY-MM-DD) is required." },
        { status: 400 },
      );
    }

    const data = await mockApi.getAvailability(doctorId, date);
    return NextResponse.json({ data });
  } catch (error) {
    return jsonError(error);
  }
}
