import { NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { ApiError } from "./client";

/** Shared helpers for the route handlers. Never log request bodies (PHI). */

export function jsonError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, fieldErrors: error.fieldErrors },
      { status: error.status },
    );
  }
  return NextResponse.json(
    { error: "Something went wrong on our end. Please try again." },
    { status: 500 },
  );
}

export async function readBody(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function validate<T>(schema: ZodSchema<T>, payload: unknown) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Please check the highlighted fields.", fieldErrors },
        { status: 422 },
      ),
    };
  }
  return { ok: true as const, data: result.data };
}
