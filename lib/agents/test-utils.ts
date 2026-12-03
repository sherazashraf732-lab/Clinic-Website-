import type {
  Appointment,
  FollowUp,
  Invoice,
  InvoiceLine,
  Order,
  Patient,
  RoutingRule,
  Visit,
  WaitlistEntry,
} from "@/lib/db/types";

/** Minimal complete row builders so rule tests stay readable and typed. */

const now = "2026-12-03T12:00:00.000Z";

function base(id: string) {
  return {
    id,
    clinic_id: "clinic-1",
    created_at: now,
    updated_at: now,
  };
}

export function patient(id = "p1", overrides: Partial<Patient> = {}): Patient {
  return {
    ...base(id),
    first_name: "Test",
    last_name: "Patient",
    dob: "1970-01-01",
    phone: "(512) 555-0100",
    email: "test@example.com",
    preferred_language: "en",
    insurance_carrier: "Aetna",
    member_id_last4: "1234",
    is_demo: true,
    ...overrides,
  };
}

export function appointment(id: string, overrides: Partial<Appointment> = {}): Appointment {
  return {
    ...base(id),
    patient_id: "p1",
    clinician_id: "c1",
    starts_at: "2026-12-03T15:00:00.000Z",
    ends_at: "2026-12-03T15:20:00.000Z",
    type: "Follow-up",
    reason: "Follow-up",
    status: "scheduled",
    source: "web",
    reference: `NF-${id}`,
    ...overrides,
  };
}

export function visit(id: string, overrides: Partial<Visit> = {}): Visit {
  return {
    ...base(id),
    appointment_id: "a1",
    completed_at: "2026-12-01T16:00:00.000Z",
    duration_minutes: 20,
    visit_type: "Follow-up",
    em_level: "99213",
    ...overrides,
  };
}

export function order(id: string, overrides: Partial<Order> = {}): Order {
  return {
    ...base(id),
    patient_id: "p1",
    visit_id: "v1",
    ordering_clinician_id: "c1",
    kind: "lab",
    description: "A1c",
    receiving_facility: "Northfield lab",
    receiving_contact: "results@example.com",
    ordered_at: "2026-11-20T15:00:00.000Z",
    expected_by: "2026-11-23T15:00:00.000Z",
    status: "sent",
    result_received_at: null,
    reviewed_at: null,
    lab_flag: null,
    ...overrides,
  };
}

export function followUp(id: string, overrides: Partial<FollowUp> = {}): FollowUp {
  return {
    ...base(id),
    patient_id: "p1",
    visit_id: "v1",
    due_on: "2026-11-25",
    reason: "Repeat blood pressure check",
    status: "open",
    linked_appointment_id: null,
    ...overrides,
  };
}

export function invoice(id: string, overrides: Partial<Invoice> = {}): Invoice {
  return {
    ...base(id),
    visit_id: "v1",
    patient_id: "p1",
    status: "open",
    total_cents: 16500,
    balance_cents: 16500,
    issued_at: "2026-11-01T12:00:00.000Z",
    due_at: "2026-12-01T12:00:00.000Z",
    ...overrides,
  };
}

export function invoiceLine(id: string, overrides: Partial<InvoiceLine> = {}): InvoiceLine {
  return {
    ...base(id),
    invoice_id: "i1",
    cpt_code: "99213",
    icd10_codes: ["Z00.00"],
    units: 1,
    amount_cents: 16500,
    description: "Follow-up visit",
    ...overrides,
  };
}

export function waitlistEntry(id: string, overrides: Partial<WaitlistEntry> = {}): WaitlistEntry {
  return {
    ...base(id),
    patient_id: "p1",
    clinician_id: null,
    earliest: "2026-12-01T00:00:00.000Z",
    latest: "2026-12-20T00:00:00.000Z",
    notes: "",
    status: "waiting",
    offered_appointment_id: null,
    offer_expires_at: null,
    ...overrides,
  };
}

export function routingRule(id: string, overrides: Partial<RoutingRule> = {}): RoutingRule {
  return {
    ...base(id),
    created_by: "profile-1",
    name: "Abnormal → high",
    condition: { lab_flag: "abnormal" },
    action: { route_to: "ordering_clinician", priority: "high" },
    active: true,
    ...overrides,
  };
}

export const NOW = new Date("2026-12-03T12:00:00.000Z");

export function schedule(overrides: Partial<import("@/lib/db/types").Schedule> = {}) {
  return {
    ...base("s1"),
    clinician_id: "c1",
    weekday: 4,
    start_time: "09:00",
    end_time: "12:00",
    slot_minutes: 20,
    ...overrides,
  };
}

export function emptyDb(): import("@/lib/db/types").ClinicDb {
  return {
    clinics: [],
    profiles: [],
    clinicians: [],
    schedules: [],
    patients: [],
    appointments: [],
    waitlist_entries: [],
    visits: [],
    orders: [],
    follow_ups: [],
    invoices: [],
    invoice_lines: [],
    payments: [],
    consents: [],
    message_templates: [],
    messages: [],
    routing_rules: [],
    tasks: [],
    agents: [],
    agent_runs: [],
    agent_findings: [],
    approvals: [],
    daily_summaries: [],
    audit_log: [],
    demo_state: [],
  };
}
