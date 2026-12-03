import { NextResponse } from "next/server";
import { mockApi } from "@/lib/api/mock";
import { jsonError, readBody, validate } from "@/lib/api/http";
import { insuranceCheckSchema } from "@/lib/schemas";

// TODO(backend): replace with a real eligibility check (Availity, Change Healthcare,
// or the clearinghouse already used by the practice).

export async function POST(request: Request) {
  try {
    const payload = await readBody(request);
    const parsed = validate(insuranceCheckSchema, payload);
    if (!parsed.ok) return parsed.response;

    const result = await mockApi.checkInsurance(
      parsed.data.carrier,
      parsed.data.memberId || undefined,
    );
    return NextResponse.json({ data: result });
  } catch (error) {
    return jsonError(error);
  }
}
