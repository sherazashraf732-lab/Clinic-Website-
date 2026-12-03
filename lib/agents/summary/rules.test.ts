import { describe, expect, it } from "vitest";
import { buildMetrics, templateNarrative } from "./rules";
import { emptyDb } from "@/lib/agents/test-utils";
import { numbersAreGrounded } from "@/lib/ai";
import type { Appointment, Payment, Visit } from "@/lib/db/types";

const NOW = new Date("2026-12-03T18:00:00.000Z"); // Thu 12:00 in Chicago
const TZ = "America/Chicago";

function appointment(id: string, overrides: Partial<Appointment> = {}): Appointment {
  return {
    id,
    clinic_id: "c1",
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
    patient_id: "p1",
    clinician_id: "cl1",
    starts_at: "2026-12-02T15:00:00.000Z", // Wed 09:00 Chicago = yesterday
    ends_at: "2026-12-02T15:20:00.000Z",
    type: "Follow-up",
    reason: "Follow-up",
    status: "completed",
    source: "web",
    reference: id,
    ...overrides,
  };
}

function visit(id: string, overrides: Partial<Visit> = {}): Visit {
  return {
    id,
    clinic_id: "c1",
    created_at: "2026-12-02T15:00:00.000Z",
    updated_at: "2026-12-02T15:00:00.000Z",
    appointment_id: "a1",
    completed_at: "2026-12-02T16:00:00.000Z",
    duration_minutes: 20,
    visit_type: "Follow-up",
    em_level: "99213",
    ...overrides,
  };
}

describe("buildMetrics", () => {
  it("counts yesterday's visits, no-shows and new patients in clinic time", () => {
    const db = emptyDb();
    db.appointments = [
      appointment("a1"),
      appointment("a2", { status: "no_show", starts_at: "2026-12-02T17:00:00.000Z" }),
      appointment("a3", { type: "New patient", starts_at: "2026-12-02T18:00:00.000Z" }),
      appointment("a4", { starts_at: "2026-12-03T15:00:00.000Z" }), // today, not counted
    ];
    db.visits = [visit("v1")];
    const metrics = buildMetrics(db, NOW, TZ);
    expect(metrics.visitsCompleted).toBe(1);
    expect(metrics.noShows).toBe(1);
    expect(metrics.newPatients).toBe(1);
    expect(metrics.date).toBe("2026-12-02");
  });

  it("counts a late-night visit on the correct clinic day, not the UTC day", () => {
    const db = emptyDb();
    db.visits = [visit("v1", { completed_at: "2026-12-03T05:30:00.000Z" })]; // Wed 23:30 Chicago
    const metrics = buildMetrics(db, NOW, TZ);
    expect(metrics.visitsCompleted).toBe(1);
  });

  it("sums billed invoices and collected payments for yesterday", () => {
    const db = emptyDb();
    db.visits = [visit("v1")];
    db.invoices = [
      {
        id: "i1",
        clinic_id: "c1",
        created_at: "2026-12-02T16:00:00.000Z",
        updated_at: "2026-12-02T16:00:00.000Z",
        visit_id: "v1",
        patient_id: "p1",
        status: "open",
        total_cents: 16500,
        balance_cents: 6500,
        issued_at: "2026-12-02T16:00:00.000Z",
        due_at: "2027-01-01T16:00:00.000Z",
      },
    ];
    const payment: Payment = {
      id: "pay1",
      clinic_id: "c1",
      created_at: "2026-12-02T17:00:00.000Z",
      updated_at: "2026-12-02T17:00:00.000Z",
      invoice_id: "i1",
      amount_cents: 10000,
      paid_at: "2026-12-02T17:00:00.000Z",
      method: "Card",
    };
    db.payments = [payment];
    const metrics = buildMetrics(db, NOW, TZ);
    expect(metrics.billedCents).toBe(16500);
    expect(metrics.collectedCents).toBe(10000);
  });

  it("counts open loops and pending approvals", () => {
    const db = emptyDb();
    const finding = {
      id: "f1",
      clinic_id: "c1",
      created_at: "2026-12-02T00:00:00.000Z",
      updated_at: "2026-12-02T00:00:00.000Z",
      agent_key: "journey" as const,
      run_id: "r1",
      entity_type: "order",
      entity_id: "o1",
      patient_id: "p1",
      kind: "missing_report",
      severity: "high" as const,
      summary: "Late lab",
      details: {},
      status: "open" as const,
      dedupe_key: "journey:missing:o1",
    };
    db.agent_findings = [finding, { ...finding, id: "f2", dedupe_key: "d2" }];
    db.approvals = [
      {
        id: "ap1",
        clinic_id: "c1",
        created_at: "2026-12-02T00:00:00.000Z",
        updated_at: "2026-12-02T00:00:00.000Z",
        finding_id: "f1",
        agent_key: "journey",
        action_type: "send_status_request",
        payload: {},
        preview: "Email",
        status: "pending",
        decided_by: null,
        decided_at: null,
        decision_note: null,
      },
    ];
    const metrics = buildMetrics(db, NOW, TZ);
    expect(metrics.openLoops).toEqual({ missing_report: 2 });
    expect(metrics.pendingApprovals).toBe(1);
    expect(metrics.urgentItems[0].severity).toBe("high");
  });

  it("returns seven days of trend ending yesterday", () => {
    const db = emptyDb();
    const metrics = buildMetrics(db, NOW, TZ);
    expect(metrics.trend7d).toHaveLength(7);
    expect(metrics.trend7d[0].date).toBe("2026-11-26");
    expect(metrics.trend7d[6].date).toBe("2026-12-02");
  });
});

describe("templateNarrative", () => {
  it("mentions the computed numbers and never a patient name", () => {
    const db = emptyDb();
    db.appointments = [appointment("a1"), appointment("a2", { status: "no_show" })];
    db.visits = [visit("v1")];
    const metrics = buildMetrics(db, NOW, TZ);
    const narrative = templateNarrative(metrics);
    expect(narrative).toContain("1 visit");
    expect(narrative).toContain("1 no-shows");
    expect(narrative).not.toMatch(/Test Patient/);
    expect(narrative.split(". ").length).toBeGreaterThanOrEqual(3);
  });
});

describe("numbersAreGrounded", () => {
  const metrics = { visits: 18, noShows: 2, billedCents: 594000 };

  it("accepts a narrative whose numbers all appear in the metrics", () => {
    expect(numbersAreGrounded("There were 18 visits and 2 no-shows.", metrics)).toBe(true);
  });

  it("rejects an invented number", () => {
    expect(numbersAreGrounded("There were 21 visits and 2 no-shows.", metrics)).toBe(false);
  });

  it("rejects a rounded or reformatted new number", () => {
    expect(numbersAreGrounded("Billing issued $595,000 this week.", metrics)).toBe(false);
  });
});
