import { NextResponse } from "next/server";
import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { agentCronFunctions, eventFunctions } from "@/lib/inngest/functions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Inngest endpoint: one cron per agent plus event-driven checks.
 * Local: `npx inngest-cli dev` and open /api/inngest.
 * TODO(prod): set INNGEST_EVENT_KEY / INNGEST_SIGNING_KEY and add alerting on
 * failed runs. Every dashboard also has "Run now", so a demo never waits.
 */
const handlers = serve({
  client: inngest,
  functions: [...agentCronFunctions, ...eventFunctions],
});

/**
 * Without a signing key the SDK refuses to serve outside local dev. The demo
 * build has none, so answer with a clear "not configured" instead of a 500.
 */
const configured =
  Boolean(process.env.INNGEST_SIGNING_KEY) ||
  process.env.INNGEST_DEV === "1" ||
  process.env.NODE_ENV !== "production";

const notConfigured = () =>
  NextResponse.json(
    {
      configured: false,
      note: "Inngest is not configured. Set INNGEST_SIGNING_KEY and INNGEST_EVENT_KEY, or run `npx inngest-cli dev` with INNGEST_DEV=1.",
    },
    { status: 200 },
  );

export const GET = ((...args: Parameters<typeof handlers.GET>) =>
  configured ? handlers.GET(...args) : notConfigured()) as typeof handlers.GET;
export const POST = ((...args: Parameters<typeof handlers.POST>) =>
  configured ? handlers.POST(...args) : notConfigured()) as typeof handlers.POST;
export const PUT = ((...args: Parameters<typeof handlers.PUT>) =>
  configured ? handlers.PUT(...args) : notConfigured()) as typeof handlers.PUT;
