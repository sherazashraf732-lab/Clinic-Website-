import { clinicNow, currentClinicId, getDb, mutateDb, newId, rowBase } from "./mock-store";
import type {
  Agent,
  AgentKey,
  Appointment,
  Clinician,
  ClinicDb,
  Consent,
  Invoice,
  MessageTemplate,
  Patient,
  Profile,
  Role,
} from "./types";

/**
 * Read helpers over the demo store. Dashboard pages and agents both go through
 * this module so swapping the storage engine stays contained.
 *
 * TODO(prod): when DATA_SOURCE=supabase these become SQL calls; the shapes stay
 * the same. See lib/db/supabase.ts and supabase/migrations/.
 */

export const now = clinicNow;
export { currentClinicId, mutateDb, newId, rowBase };

export function db(): ClinicDb {
  return getDb();
}

export function clinic(): ClinicDb["clinics"][number] {
  const row = getDb().clinics[0];
  if (!row) throw new Error("Demo clinic missing. Run `npm run seed:demo`.");
  return row;
}

export function clinicId(): string {
  return currentClinicId();
}

export function patient(id: string | null | undefined): Patient | undefined {
  if (!id) return undefined;
  return getDb().patients.find((p) => p.id === id);
}

export function patientName(id: string | null | undefined): string {
  const p = patient(id);
  return p ? `${p.first_name} ${p.last_name}` : "Unknown patient";
}

export function clinician(id: string | null | undefined): Clinician | undefined {
  if (!id) return undefined;
  return getDb().clinicians.find((c) => c.id === id);
}

export function clinicianName(id: string | null | undefined): string {
  return clinician(id)?.name ?? "Unassigned";
}

export function clinicianForProfile(profileId: string | null | undefined): Clinician | undefined {
  if (!profileId) return undefined;
  return getDb().clinicians.find((c) => c.profile_id === profileId);
}

export function profile(id: string | null | undefined): Profile | undefined {
  if (!id) return undefined;
  return getDb().profiles.find((p) => p.id === id);
}

export function profileByEmail(email: string): Profile | undefined {
  return getDb().profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
}

export function profilesByRole(role: Role): Profile[] {
  return getDb().profiles.filter((p) => p.role === role);
}

export function appointmentsBetween(fromIso: string, toIso: string): Appointment[] {
  return getDb()
    .appointments.filter((a) => a.starts_at >= fromIso && a.starts_at < toIso)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export function appointmentsForPatient(patientId: string): Appointment[] {
  return getDb()
    .appointments.filter((a) => a.patient_id === patientId)
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
}

export function activeConsent(patientId: string, type: Consent["type"]): Consent | undefined {
  return getDb().consents.find(
    (c) => c.patient_id === patientId && c.type === type && !c.revoked_at,
  );
}

export function consentPhone(patientId: string): string | null {
  if (!activeConsent(patientId, "sms")) return null;
  return patient(patientId)?.phone ?? null;
}

export function template(key: string, language: "en" | "es" = "en"): MessageTemplate | undefined {
  const rows = getDb().message_templates.filter((t) => t.key === key);
  return rows.find((t) => t.language === language) ?? rows[0];
}

export function agent(key: AgentKey): Agent | undefined {
  return getDb().agents.find((a) => a.key === key);
}

export function invoiceForVisit(visitId: string): Invoice | undefined {
  return getDb().invoices.find((i) => i.visit_id === visitId);
}

export function appointment(id: string | null | undefined): Appointment | undefined {
  if (!id) return undefined;
  return getDb().appointments.find((a) => a.id === id);
}

export function clinicianColor(id: string | null | undefined): string {
  return clinician(id)?.color ?? "#9CB0A4";
}

export function initials(name: string): string {
  return name
    .replace(/^(Dr\.|Priya)\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function patientInitials(id: string | null | undefined): string {
  const p = patient(id);
  if (!p) return "?";
  return `${p.first_name[0] ?? ""}${p.last_name[0] ?? ""}`.toUpperCase();
}

export function searchPatients(query: string, limit = 12): Patient[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return getDb()
    .patients.filter((p) => `${p.first_name} ${p.last_name}`.toLowerCase().includes(q))
    .slice(0, limit);
}

export function openFindings(limit?: number): ClinicDb["agent_findings"] {
  const rows = getDb()
    .agent_findings.filter((f) => f.status === "open")
    .sort((a, b) => {
      const order = { urgent: 0, high: 1, warn: 2, info: 3 } as const;
      return order[a.severity] - order[b.severity] || b.created_at.localeCompare(a.created_at);
    });
  return typeof limit === "number" ? rows.slice(0, limit) : rows;
}

export function pendingApprovals(): ClinicDb["approvals"] {
  return getDb()
    .approvals.filter((a) => a.status === "pending")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function messagesForPatient(patientId: string): ClinicDb["messages"] {
  return getDb()
    .messages.filter((m) => m.patient_id === patientId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function latestRun(key: AgentKey): ClinicDb["agent_runs"][number] | undefined {
  return getDb()
    .agent_runs.filter((r) => r.agent_key === key)
    .sort((a, b) => b.started_at.localeCompare(a.started_at))[0];
}

export function auditLog(limit = 100): ClinicDb["audit_log"] {
  return getDb()
    .audit_log.slice()
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
}

/** JSON-safe clone used by pages that render seeded rows. */
export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
