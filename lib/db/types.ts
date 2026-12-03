/**
 * Database row types. These mirror supabase/migrations/0001_schema.sql one to one.
 * Every row carries clinic_id so RLS can scope it to a staff member's clinic.
 *
 * TODO(prod): these are plain interfaces, not an ORM. Keep the SQL as the source
 * of truth; regenerate the interfaces if the schema moves.
 */

export type Role = "owner" | "clinician" | "front_desk" | "billing";

export type AgentKey = "scheduler" | "journey" | "noshow" | "revenue" | "summary";

export type Severity = "info" | "warn" | "high" | "urgent";
export type FindingSeverity = Severity;
export type ApprovalAction = Approval["action_type"];

export interface BaseRow {
  id: string;
  clinic_id: string;
  created_at: string;
  updated_at: string;
}

export interface Clinic extends BaseRow {
  name: string;
  timezone: string;
  address: string;
  phone: string;
  hours: Record<string, { open: string; close: string } | null>;
  settings: Record<string, unknown>;
}

export interface Profile extends BaseRow {
  user_id: string;
  email: string;
  full_name: string;
  role: Role;
  /** Demo only. Production uses Supabase Auth; never store passwords here. */
  demo_password?: string;
}

export interface Clinician extends BaseRow {
  profile_id: string | null;
  name: string;
  credentials: string;
  specialty: string;
  color: string;
  accepts_new: boolean;
}

export interface Schedule extends BaseRow {
  clinician_id: string;
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
}

export interface Patient extends BaseRow {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  preferred_language: "en" | "es";
  insurance_carrier: string;
  member_id_last4: string;
  is_demo: boolean;
}

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "no_show"
  | "cancelled";

export interface Appointment extends BaseRow {
  patient_id: string;
  clinician_id: string;
  starts_at: string;
  ends_at: string;
  type: string;
  reason: string;
  status: AppointmentStatus;
  source: "web" | "phone" | "agent";
  reference: string;
}

export interface WaitlistEntry extends BaseRow {
  patient_id: string;
  clinician_id: string | null;
  earliest: string;
  latest: string;
  notes: string;
  status: "waiting" | "offered" | "booked" | "expired" | "removed";
  offered_appointment_id: string | null;
  offer_expires_at: string | null;
}

export interface Visit extends BaseRow {
  appointment_id: string;
  completed_at: string;
  duration_minutes: number;
  visit_type: string;
  em_level: string;
}

export type OrderKind = "lab" | "imaging" | "referral";
export type OrderStatus =
  | "ordered"
  | "sent"
  | "scheduled"
  | "result_received"
  | "reviewed"
  | "closed"
  | "cancelled";
export type LabFlag = "normal" | "abnormal" | "critical" | null;

export interface Order extends BaseRow {
  patient_id: string;
  visit_id: string | null;
  ordering_clinician_id: string;
  kind: OrderKind;
  description: string;
  receiving_facility: string;
  receiving_contact: string;
  ordered_at: string;
  expected_by: string;
  status: OrderStatus;
  result_received_at: string | null;
  reviewed_at: string | null;
  lab_flag: LabFlag;
}

export interface FollowUp extends BaseRow {
  patient_id: string;
  visit_id: string | null;
  due_on: string;
  reason: string;
  status: "open" | "scheduled" | "done" | "dismissed";
  linked_appointment_id: string | null;
}

export type InvoiceStatus = "draft" | "open" | "paid" | "void";

export interface Invoice extends BaseRow {
  visit_id: string;
  patient_id: string;
  status: InvoiceStatus;
  total_cents: number;
  balance_cents: number;
  issued_at: string;
  due_at: string;
}

export interface InvoiceLine extends BaseRow {
  invoice_id: string;
  cpt_code: string | null;
  icd10_codes: string[];
  units: number;
  amount_cents: number;
  description: string;
}

export interface Payment extends BaseRow {
  invoice_id: string;
  amount_cents: number;
  paid_at: string;
  method: string;
}

export interface Consent extends BaseRow {
  patient_id: string;
  type: "sms" | "email" | "family_share" | "treatment_form";
  granted_at: string;
  revoked_at: string | null;
  source: string;
  document_ref: string | null;
}

export type MessageChannel = "sms" | "email" | "fax";

export interface MessageTemplate extends BaseRow {
  key: string;
  channel: "sms" | "email";
  language: "en" | "es";
  body: string;
  subject: string | null;
  approved_by: string | null;
  approved_at: string | null;
}

export interface Message extends BaseRow {
  patient_id: string | null;
  to: string;
  channel: MessageChannel;
  direction: "out" | "in";
  body: string;
  status: "queued" | "sent" | "delivered" | "failed" | "blocked";
  block_reason: string | null;
  template_key: string | null;
  agent_run_id: string | null;
  approval_id: string | null;
  scheduled_for: string | null;
}

export interface RoutingRule extends BaseRow {
  created_by: string;
  name: string;
  condition: { lab_flag?: LabFlag; order_kind?: OrderKind };
  action: { route_to: "ordering_clinician" | "front_desk"; priority: Severity };
  active: boolean;
}

export interface Task extends BaseRow {
  assigned_role: Role;
  assigned_profile_id: string | null;
  title: string;
  detail: string;
  priority: "low" | "normal" | "high" | "urgent";
  due_at: string;
  status: "open" | "done" | "dismissed";
  source_finding_id: string | null;
}

export interface Agent extends BaseRow {
  key: AgentKey;
  name: string;
  enabled: boolean;
  schedule_cron: string;
  settings: Record<string, unknown>;
}

export interface AgentRun extends BaseRow {
  agent_key: AgentKey;
  started_at: string;
  finished_at: string | null;
  status: "running" | "success" | "failed";
  stats: {
    findings?: number;
    new_findings?: number;
    approvals?: number;
    actions?: number;
    [key: string]: number | undefined;
  };
  error: string | null;
}

export interface AgentFinding extends BaseRow {
  agent_key: AgentKey;
  run_id: string;
  entity_type: string;
  entity_id: string;
  patient_id: string | null;
  kind: string;
  severity: Severity;
  summary: string;
  details: Record<string, unknown>;
  status: "open" | "actioned" | "resolved" | "dismissed";
  dedupe_key: string;
}

export interface Approval extends BaseRow {
  finding_id: string | null;
  agent_key: AgentKey;
  action_type:
    | "send_message"
    | "send_status_request"
    | "correct_invoice_line"
    | "offer_slot"
    | "staff_call";
  payload: Record<string, unknown>;
  preview: string;
  status: "pending" | "approved" | "edited" | "rejected" | "expired";
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
}

export interface DailySummary extends BaseRow {
  for_date: string;
  metrics: Record<string, unknown>;
  narrative: string;
  delivered_at: string | null;
}

export interface AuditLog extends BaseRow {
  actor_type: "user" | "agent" | "system";
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  at: string;
}

export interface DemoState {
  clinic_id: string;
  offset_ms: number;
  seeded_at: string;
  seed: number;
}

export interface ClinicDb {
  clinics: Clinic[];
  profiles: Profile[];
  clinicians: Clinician[];
  schedules: Schedule[];
  patients: Patient[];
  appointments: Appointment[];
  waitlist_entries: WaitlistEntry[];
  visits: Visit[];
  orders: Order[];
  follow_ups: FollowUp[];
  invoices: Invoice[];
  invoice_lines: InvoiceLine[];
  payments: Payment[];
  consents: Consent[];
  message_templates: MessageTemplate[];
  messages: Message[];
  routing_rules: RoutingRule[];
  tasks: Task[];
  agents: Agent[];
  agent_runs: AgentRun[];
  agent_findings: AgentFinding[];
  approvals: Approval[];
  daily_summaries: DailySummary[];
  audit_log: AuditLog[];
  demo_state: DemoState[];
}

export type TableName = keyof ClinicDb;
