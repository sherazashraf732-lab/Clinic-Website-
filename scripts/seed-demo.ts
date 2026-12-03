/**
 * Seed / reset the demo clinic.
 *
 *   npm run seed:demo     write .data/demo-db.json (mock) or Supabase
 *   npm run reset:demo    same, overwriting the existing demo database
 *
 * Deterministic: the same DEMO_SEED always produces the same clinic, patients,
 * appointments and planted problems. Timestamps are relative to "now", so the
 * demo always has a today.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createSeedDb, DEMO_SEED } from "../lib/db/seed";
import { DEMO_PASSWORDS } from "../lib/env";
import { doctors } from "../lib/data/doctors";

const TABLES_IN_ORDER = [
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
] as const;

async function seedSupabase(db: ReturnType<typeof createSeedDb>) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("DATA_SOURCE=supabase needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(url, key, { auth: { persistSession: false } });

  const clinicId = db.clinics[0].id;

  // Reset: deleting the clinic cascades every clinic-scoped row.
  const { error: deleteError } = await client.from("clinics").delete().eq("id", clinicId);
  if (deleteError) console.warn("No previous demo clinic to delete:", deleteError.message);

  // Supabase profiles reference auth.users, so create demo staff first.
  const profiles = db.profiles.map((profile) => ({ ...profile }));
  for (const profile of profiles) {
    const { data, error } = await client.auth.admin.createUser({
      email: profile.email,
      password: profile.demo_password ?? DEMO_PASSWORDS[profile.role],
      email_confirm: true,
      user_metadata: { full_name: profile.full_name, demo: true },
    });
    if (error && !/already/i.test(error.message)) throw error;
    if (data?.user) profile.user_id = data.user.id;
  }

  const rows: Record<string, unknown[]> = { ...db, profiles };
  for (const table of TABLES_IN_ORDER) {
    const data = rows[table] as Array<Record<string, unknown>> | undefined;
    if (!data?.length) continue;
    for (let index = 0; index < data.length; index += 200) {
      const chunk = data.slice(index, index + 200);
      const { error } = await client.from(table).insert(chunk);
      if (error) throw new Error(`Seeding ${table}: ${error.message}`);
    }
    console.log(`  ${table}: ${data.length}`);
  }
}

async function main() {
  const reset = process.argv.includes("--reset");
  const now = new Date();
  const db = createSeedDb({
    now,
    seed: Number(process.env.DEMO_SEED ?? DEMO_SEED),
  });

  console.log(
    `Seeding demo clinic: ${db.patients.length} patients, ${db.appointments.length} appointments, ` +
      `${db.orders.length} orders, ${db.invoices.length} invoices, ${doctors.length} clinicians.`,
  );

  if (process.env.DATA_SOURCE === "supabase") {
    await seedSupabase(db);
    console.log("Supabase demo clinic seeded.");
    return;
  }

  const dir = path.join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "demo-db.json");
  writeFileSync(file, JSON.stringify(db), "utf8");
  console.log(`${reset ? "Reset" : "Seeded"} ${file}`);
  console.log("Demo logins: owner@northfield.example / clinician@ / frontdesk@ / billing@ (see .env.example).");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
