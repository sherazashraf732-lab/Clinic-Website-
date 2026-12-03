import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { refillSchema } from "@/lib/schemas";

// TODO(backend): route to the EHR prescription queue with HIPAA-compliant storage.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(refillSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.submitRefillRequest({
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      dob: parsed.data.dob,
      phone: parsed.data.phone,
      medication: parsed.data.medication,
      pharmacy: parsed.data.pharmacy,
      notes: parsed.data.notes || undefined,
    });
    return NextResponse.json({ data: result }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
