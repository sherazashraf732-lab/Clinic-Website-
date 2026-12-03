import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { applicationSchema } from "@/lib/schemas";

// TODO(backend): replace with the practice's HR/ATS integration.

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(applicationSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.submitApplication({
      roleId: parsed.data.roleId,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      experience: parsed.data.experience,
      message: parsed.data.message,
    });
    return NextResponse.json({ data: result }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
