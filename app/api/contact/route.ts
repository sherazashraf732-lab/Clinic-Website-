import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { contactSchema } from "@/lib/schemas";

// TODO(backend): replace with an email/helpdesk provider and route by topic.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(contactSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.submitContact({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || undefined,
      topic: parsed.data.topic,
      message: parsed.data.message,
    });
    return NextResponse.json({ data: result }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
