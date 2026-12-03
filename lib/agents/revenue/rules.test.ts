import { describe, expect, it } from "vitest";
import { agingBuckets, detectLeaks, estimateVisitAmount, reconcile, totalLeakage } from "./rules";
import { NOW, invoice, invoiceLine, visit } from "@/lib/agents/test-utils";

describe("detectLeaks — unbilled visits", () => {
  it("flags a completed visit older than 24 hours with no invoice", () => {
    const leaks = detectLeaks({
      visits: [visit("v1", { completed_at: "2026-12-01T15:00:00.000Z" })],
      invoices: [],
      invoiceLines: [],
      now: NOW,
    });
    expect(leaks).toHaveLength(1);
    expect(leaks[0].kind).toBe("unbilled_visit");
    expect(leaks[0].amountCents).toBe(16500);
  });

  it("does not flag a visit completed less than 24 hours ago", () => {
    const leaks = detectLeaks({
      visits: [visit("v1", { completed_at: "2026-12-03T06:00:00.000Z" })],
      invoices: [],
      invoiceLines: [],
      now: NOW,
    });
    expect(leaks).toEqual([]);
  });

  it("does not flag a visit that has an invoice", () => {
    const leaks = detectLeaks({
      visits: [visit("v1")],
      invoices: [invoice("i1", { visit_id: "v1" })],
      invoiceLines: [invoiceLine("l1", { invoice_id: "i1" })],
      now: NOW,
    });
    expect(leaks).toEqual([]);
  });
});

describe("detectLeaks — coding", () => {
  it("flags a missing CPT code and a missing ICD-10 code separately", () => {
    const leaks = detectLeaks({
      visits: [],
      invoices: [invoice("i1", { visit_id: "v1" })],
      invoiceLines: [
        invoiceLine("l1", { invoice_id: "i1", cpt_code: null }),
        invoiceLine("l2", { invoice_id: "i1", icd10_codes: [] }),
      ],
      now: NOW,
    });
    expect(leaks.map((leak) => leak.kind)).toEqual(["missing_code", "missing_code"]);
    expect(leaks.map((leak) => leak.details.missing)).toEqual(["cpt_code", "icd10_codes"]);
  });

  it("flags the second of two identical lines as a duplicate", () => {
    const leaks = detectLeaks({
      visits: [],
      invoices: [invoice("i1", { visit_id: "v1" })],
      invoiceLines: [
        invoiceLine("l1", { invoice_id: "i1" }),
        invoiceLine("l2", { invoice_id: "i1" }),
      ],
      now: NOW,
    });
    expect(leaks).toHaveLength(1);
    expect(leaks[0].kind).toBe("duplicate_line");
    expect(leaks[0].entityId).toBe("l2");
  });
});

describe("detectLeaks — duration vs E/M", () => {
  it("flags a 9-minute visit billed as 99215 as review only", () => {
    const leaks = detectLeaks({
      visits: [visit("v1", { em_level: "99215", duration_minutes: 9 })],
      invoices: [invoice("i1", { visit_id: "v1" })],
      invoiceLines: [invoiceLine("l1", { invoice_id: "i1", cpt_code: "99215", amount_cents: 36200 })],
      now: NOW,
    });
    expect(leaks).toHaveLength(1);
    expect(leaks[0].kind).toBe("duration_mismatch");
    expect(leaks[0].summary).toContain("Review only");
  });

  it("does not flag a normal 20-minute 99213", () => {
    const leaks = detectLeaks({
      visits: [visit("v1")],
      invoices: [invoice("i1", { visit_id: "v1" })],
      invoiceLines: [invoiceLine("l1", { invoice_id: "i1" })],
      now: NOW,
    });
    expect(leaks).toEqual([]);
  });
});

describe("totals and aging", () => {
  it("sums every item and estimates a new-patient visit", () => {
    expect(estimateVisitAmount(visit("v1", { em_level: "99204" }))).toBe(31200);
    const leaks = detectLeaks({
      visits: [visit("v1", { completed_at: "2026-12-01T15:00:00.000Z", em_level: "99204" })],
      invoices: [],
      invoiceLines: [],
      now: NOW,
    });
    expect(totalLeakage(leaks)).toBe(31200);
  });

  it("buckets open balances at 30 / 60 / 90 days", () => {
    const buckets = agingBuckets(
      [
        invoice("i1", { issued_at: "2026-11-20T12:00:00.000Z" }),
        invoice("i2", { issued_at: "2026-10-20T12:00:00.000Z" }),
        invoice("i3", { issued_at: "2026-09-20T12:00:00.000Z" }),
        invoice("i4", { issued_at: "2026-08-01T12:00:00.000Z" }),
        invoice("i5", { status: "paid", balance_cents: 0 }),
      ],
      NOW,
    );
    expect(buckets).toEqual({ current: 16500, d30: 16500, d60: 16500, d90: 16500, total: 66000 });
  });
});

describe("reconcile", () => {
  it("counts completed visits, invoices and payments in the window", () => {
    const result = reconcile({
      visits: [visit("v1"), visit("v2", { completed_at: "2026-11-20T15:00:00.000Z" })],
      invoices: [
        invoice("i1", { visit_id: "v1", total_cents: 16500 }),
        invoice("i2", { visit_id: "v2", total_cents: 10000 }),
      ],
      payments: [
        {
          ...invoice("p1"),
          invoice_id: "i1",
          amount_cents: 10000,
          paid_at: "2026-12-02T15:00:00.000Z",
          method: "Card",
        },
      ],
      from: new Date("2026-12-01T00:00:00.000Z"),
      to: new Date("2026-12-03T18:00:00.000Z"),
    });
    expect(result.completedVisits).toBe(1);
    expect(result.invoicedVisits).toBe(1);
    expect(result.billedCents).toBe(16500);
    expect(result.collectedCents).toBe(10000);
    expect(result.gapCents).toBe(6500);
  });
});
