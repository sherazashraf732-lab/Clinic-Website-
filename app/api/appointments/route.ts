import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { appointmentInputSchema, cancelSchema } from "@/lib/schemas";

// TODO(backend): replace with real EHR/scheduling (e.g. Athena, DrChrono, NextGen)
// and email provider. This handler must never persist PHI in plain storage.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(appointmentInputSchema, payload);
    if (!parsed.ok) return parsed.response;

    const appointment = await mockApi.createAppointment({
      ...parsed.data,
      dob: parsed.data.dob || "",
    });
    return NextResponse.json({ data: appointment }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(cancelSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.cancelAppointment(parsed.data.reference);
    return NextResponse.json({ data: result });
  } catch (error) {
    return jsonError(error);
  }
}
