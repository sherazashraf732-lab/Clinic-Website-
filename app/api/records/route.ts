import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { recordsSchema } from "@/lib/schemas";

// TODO(backend): route to the release-of-information workflow with identity verification.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(recordsSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.submitRecordsRequest({
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      dob: parsed.data.dob,
      email: parsed.data.email,
      phone: parsed.data.phone,
      recordsFor: parsed.data.recordsFor,
      dateRange: parsed.data.dateRange,
      deliveryMethod: parsed.data.deliveryMethod,
      notes: parsed.data.notes || undefined,
    });
    return NextResponse.json({ data: result }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
