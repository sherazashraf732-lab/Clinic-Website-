import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { ClinicDb, TableName } from "./types";

/**
 * Supabase adapters.
 *
 * The demo runs on the local store; these functions are the production seam.
 * Reads use the caller's session (RLS enforced). Jobs and the seed script use the
 * service role, which bypasses RLS — keep that key server-only.
 *
 * TODO(prod): replace the demo store with repositories built on these helpers, and
 * add integration tests against a real Supabase project.
 */

const TABLE_NAMES: TableName[] = [
  "clinics",
  "profiles",
  "clinicians",
  "schedules",
  "patients",
  "appointments",
  "waitlist_entries",
  "visits",
  "orders",
  "follow_ups",
  "invoices",
  "invoice_lines",
  "payments",
  "consents",
  "message_templates",
  "messages",
  "routing_rules",
  "tasks",
  "agents",
  "agent_runs",
  "agent_findings",
  "approvals",
  "daily_summaries",
  "audit_log",
];

export function supabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Session-scoped client for server components and route handlers. */
export function supabaseServer(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).");
  }
  const cookieStore = cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(items) {
        try {
          items.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a server component; middleware refreshes the session.
        }
      },
    },
  });
}

/**
 * Read a whole clinic into the same shape the demo engine uses. Used by the
 * Supabase seed verification and by agents when running off Supabase.
 */
export async function loadClinicSnapshot(
  clinicId: string,
  client: SupabaseClient = supabaseAdmin(),
): Promise<Partial<ClinicDb>> {
  const result: Partial<ClinicDb> = {};
  const demoState = await client
    .from("clinics")
    .select("id, created_at")
    .eq("id", clinicId)
    .maybeSingle();
  if (demoState.error) throw demoState.error;

  for (const table of TABLE_NAMES) {
    if (table === "demo_state") continue;
    const { data, error } = await client.from(table).select("*").eq("clinic_id", clinicId);
    if (error) throw new Error(`Reading ${table}: ${error.message}`);
    (result as Record<string, unknown>)[table] = data ?? [];
  }
  return result;
}

/** Insert seed rows in chunks, respecting foreign-key order. */
export async function writeClinicSnapshot(
  db: ClinicDb,
  client: SupabaseClient = supabaseAdmin(),
): Promise<void> {
  const order: TableName[] = [...TABLE_NAMES];
  for (const table of order) {
    const rows = db[table] as unknown as Array<Record<string, unknown>>;
    if (!rows?.length) continue;
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200);
      const { error } = await client.from(table).insert(chunk);
      if (error) throw new Error(`Seeding ${table}: ${error.message}`);
    }
  }
}

export type { ClinicDb };
