import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { demoRequestSchema } from "@/lib/schemas";
import { jsonError, readBody, validate } from "@/lib/api/http";

/**
 * Demo bookings for the clinic sales pages.
 * TODO(prod): send to the CRM and a HIPAA-eligible email provider instead of the mock.
 */
export async function POST(request: Request) {
  const body = await readBody(request);
  const parsed = validate(demoRequestSchema, body);
  if (!parsed.ok) return parsed.response;
  try {
    const result = await mockApi.requestDemo(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
