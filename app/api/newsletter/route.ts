import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { newsletterSchema } from "@/lib/schemas";

// TODO(backend): replace with the clinic's email provider and double opt-in.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(newsletterSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.subscribeNewsletter(parsed.data.email);
    return NextResponse.json({ data: result }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
