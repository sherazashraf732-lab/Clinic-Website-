/**
 * Environment access. Centralised so demo safety checks happen in one place.
 *
 * TODO(prod): validate the whole set at boot with zod and fail closed.
 */

export const DATA_SOURCE: "mock" | "supabase" =
  process.env.DATA_SOURCE === "supabase" ? "supabase" : "mock";

export const DEMO_MODE = process.env.DEMO_MODE !== "false";

export const AI_PROVIDER = process.env.AI_PROVIDER === "anthropic" ? "anthropic" : "template";
export const AI_MODEL = process.env.AI_MODEL || "claude-haiku-5-5";

export const MESSAGING_PROVIDER =
  process.env.MESSAGING_PROVIDER === "twilio"
    ? "twilio"
    : process.env.MESSAGING_PROVIDER === "resend"
      ? "resend"
      : "outbox";

export const AUTH_SECRET = process.env.AUTH_SECRET || "northfield-demo-secret-change-me";

export const DEMO_PASSWORDS = {
  owner: process.env.DEMO_PASSWORD_OWNER || "demo-owner-2026",
  clinician: process.env.DEMO_PASSWORD_CLINICIAN || "demo-clinician-2026",
  front_desk: process.env.DEMO_PASSWORD_FRONT_DESK || "demo-frontdesk-2026",
  billing: process.env.DEMO_PASSWORD_BILLING || "demo-billing-2026",
} as const;

/**
 * Refuse to serve fake patient data from a production build unless the operator
 * has explicitly said this is a demo deployment.
 */
export function assertDemoSafety(): void {
  if (
    process.env.NODE_ENV === "production" &&
    DEMO_MODE &&
    process.env.ALLOW_DEMO_IN_PROD !== "true"
  ) {
    throw new Error(
      "Refusing to start: NODE_ENV=production with DEMO_MODE=true. Set ALLOW_DEMO_IN_PROD=true for a demo deployment or DEMO_MODE=false for real use.",
    );
  }
}

export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
