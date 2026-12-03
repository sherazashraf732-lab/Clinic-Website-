import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createSeedDb, DEMO_CLINIC_ID } from "./seed";
import type { ClinicDb } from "./types";
import { randomUUID } from "node:crypto";

/**
 * File-backed demo database.
 *
 * The demo has to run end to end on a laptop with no accounts, so the default
 * data source is this JSON store. It is a single process-wide object, persisted
 * after every mutation so a restart keeps the demo state (including time travel).
 *
 * TODO(prod): this store is for local demo only. On serverless, use
 * DATA_SOURCE=supabase; the filesystem is not writable and not shared.
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "demo-db.json");
const GLOBAL_KEY = Symbol.for("northfield.demo.db");

interface StoreGlobal {
  db?: ClinicDb;
  loaded?: boolean;
}

function storeGlobal(): StoreGlobal {
  const holder = globalThis as unknown as Record<symbol, StoreGlobal>;
  if (!holder[GLOBAL_KEY]) holder[GLOBAL_KEY] = {};
  return holder[GLOBAL_KEY];
}

function readFromDisk(): ClinicDb | null {
  try {
    if (!existsSync(DATA_FILE)) return null;
    const raw = readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as ClinicDb;
    if (!parsed.clinics?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeToDisk(db: ClinicDb): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    const temp = `${DATA_FILE}.tmp`;
    writeFileSync(temp, JSON.stringify(db), "utf8");
    renameSync(temp, DATA_FILE);
  } catch {
    // Read-only filesystem (e.g. a serverless preview). Keep working in memory.
  }
}

function load(): ClinicDb {
  const state = storeGlobal();
  if (state.db && state.loaded) return state.db;
  const fromDisk = readFromDisk();
  state.db = fromDisk ?? createSeedDb({ now: new Date() });
  state.loaded = true;
  if (!fromDisk) writeToDisk(state.db);
  return state.db;
}

export function getDb(): ClinicDb {
  return load();
}

export function saveDb(): void {
  const state = storeGlobal();
  if (state.db) writeToDisk(state.db);
}

export function mutateDb<T>(fn: (db: ClinicDb) => T): T {
  const db = load();
  const result = fn(db);
  saveDb();
  return result;
}

export function resetDb(): ClinicDb {
  const state = storeGlobal();
  const db = createSeedDb({ now: new Date() });
  state.db = db;
  state.loaded = true;
  writeToDisk(db);
  return db;
}

export function currentClinicId(): string {
  return getDb().clinics[0]?.id ?? DEMO_CLINIC_ID;
}

/** The simulated clinic clock: wall clock plus the demo time-travel offset. */
export function clinicNow(): Date {
  const db = load();
  const offset = db.demo_state[0]?.offset_ms ?? 0;
  return new Date(Date.now() + offset);
}

export function setDemoOffset(offsetMs: number): void {
  mutateDb((db) => {
    if (!db.demo_state[0]) {
      db.demo_state.push({
        clinic_id: db.clinics[0].id,
        offset_ms: offsetMs,
        seeded_at: new Date().toISOString(),
        seed: 0,
      });
    } else {
      db.demo_state[0].offset_ms = Math.max(-365 * 86_400_000, Math.min(365 * 86_400_000, offsetMs));
    }
  });
}

export function advanceDemoClock(ms: number): number {
  mutateDb((db) => {
    const state = db.demo_state[0];
    if (state) state.offset_ms = Math.max(-365 * 86_400_000, Math.min(365 * 86_400_000, state.offset_ms + ms));
  });
  return getDb().demo_state[0]?.offset_ms ?? 0;
}

export function newId(): string {
  return randomUUID();
}

export function rowBase(clinicId = currentClinicId()): {
  id: string;
  clinic_id: string;
  created_at: string;
  updated_at: string;
} {
  const at = new Date().toISOString();
  return { id: newId(), clinic_id: clinicId, created_at: at, updated_at: at };
}
