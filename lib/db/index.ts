import { DATA_SOURCE } from "@/lib/env";

export { getDb, mutateDb, resetDb, clinicNow, setDemoOffset, advanceDemoClock, newId, rowBase } from "./mock-store";
export { createSeedDb, DEMO_CLINIC_ID, DEMO_SEED } from "./seed";
export type * from "./types";

export const dataSource = DATA_SOURCE;

/**
 * Storage seam. The demo store is synchronous and file-backed; the Supabase path
 * gives async access for production. Business logic imports the repo helpers, not
 * this module, so the engine is replaceable.
 *
 * TODO(prod): move agent execution to async repositories when DATA_SOURCE=supabase.
 */
export async function withDatabase<T>(fn: () => T | Promise<T>): Promise<T> {
  return fn();
}
