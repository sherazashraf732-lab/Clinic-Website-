import type { Invoice, InvoiceLine, Payment, Visit } from "@/lib/db/types";

/**
 * Revenue Leak Detective rules. It estimates administrative gaps and proposes a
 * correction; it never submits a claim, changes an amount, or contacts an insurer.
 */

export type LeakKind =
  | "unbilled_visit"
  | "missing_code"
  | "duplicate_line"
  | "duration_mismatch";

export interface LeakItem {
  id: string;
  kind: LeakKind;
  entityType: "visit" | "invoice_line";
  entityId: string;
  patientId: string;
  visitId: string | null;
  invoiceId: string | null;
  amountCents: number;
  summary: string;
  details: Record<string, unknown>;
  dedupeKey: string;
}

const VISIT_AMOUNT: Record<string, number> = {
  "99204": 31200,
  "99215": 36200,
  "99214": 16500,
  "99213": 16500,
};

export function estimateVisitAmount(visit: Visit): number {
  return VISIT_AMOUNT[visit.em_level] ?? 16500;
}

export function detectLeaks(input: {
  visits: Visit[];
  invoices: Invoice[];
  invoiceLines: InvoiceLine[];
  now: Date;
}): LeakItem[] {
  const leaks: LeakItem[] = [];
  const invoicesByVisit = new Map(input.invoices.map((invoice) => [invoice.visit_id, invoice]));
  const invoiceIds = new Set(input.invoices.filter((i) => i.status !== "void").map((i) => i.id));
  const cutoff = input.now.getTime() - 24 * 3_600_000;

  // 1. Completed visit with no invoice after 24 hours.
  for (const visit of input.visits) {
    if (new Date(visit.completed_at).getTime() > cutoff) continue;
    if (invoicesByVisit.has(visit.id)) continue;
    leaks.push({
      id: `unbilled:${visit.id}`,
      kind: "unbilled_visit",
      entityType: "visit",
      entityId: visit.id,
      patientId: "",
      visitId: visit.id,
      invoiceId: null,
      amountCents: estimateVisitAmount(visit),
      summary: `Completed visit on ${new Date(visit.completed_at).toLocaleDateString("en-US")} has no invoice.`,
      details: {
        completed_at: visit.completed_at,
        em_level: visit.em_level,
        visit_type: visit.visit_type,
        estimated_cents: estimateVisitAmount(visit),
      },
      dedupeKey: `revenue:unbilled:${visit.id}`,
    });
  }

  // 2. Invoice line missing a CPT or ICD-10 code.
  for (const line of input.invoiceLines) {
    if (!invoiceIds.has(line.invoice_id)) continue;
    const missingCpt = !line.cpt_code;
    const missingIcd = line.icd10_codes.length === 0;
    if (!missingCpt && !missingIcd) continue;
    const invoice = input.invoices.find((i) => i.id === line.invoice_id);
    leaks.push({
      id: `code:${line.id}`,
      kind: "missing_code",
      entityType: "invoice_line",
      entityId: line.id,
      patientId: invoice?.patient_id ?? "",
      visitId: invoice?.visit_id ?? null,
      invoiceId: line.invoice_id,
      amountCents: line.amount_cents,
      summary: missingCpt
        ? `Invoice line "${line.description}" has no CPT code.`
        : `Invoice line "${line.description}" has no ICD-10 code.`,
      details: {
        missing: missingCpt ? "cpt_code" : "icd10_codes",
        cpt_code: line.cpt_code,
        icd10_codes: line.icd10_codes,
        amount_cents: line.amount_cents,
      },
      dedupeKey: `revenue:code:${line.id}:${missingCpt ? "cpt" : "icd"}`,
    });
  }

  // 3. Duplicate lines on the same invoice (same code and amount).
  const groups = new Map<string, InvoiceLine[]>();
  for (const line of input.invoiceLines) {
    if (!invoiceIds.has(line.invoice_id)) continue;
    const key = `${line.invoice_id}:${line.cpt_code ?? "none"}:${line.amount_cents}:${line.units}`;
    const list = groups.get(key) ?? [];
    list.push(line);
    groups.set(key, list);
  }
  for (const [, lines] of groups) {
    if (lines.length < 2) continue;
    const invoice = input.invoices.find((i) => i.id === lines[0].invoice_id);
    lines.slice(1).forEach((line, index) => {
      leaks.push({
        id: `dup:${line.id}`,
        kind: "duplicate_line",
        entityType: "invoice_line",
        entityId: line.id,
        patientId: invoice?.patient_id ?? "",
        visitId: invoice?.visit_id ?? null,
        invoiceId: line.invoice_id,
        amountCents: line.amount_cents,
        summary: `Possible duplicate line on invoice ${line.invoice_id.slice(-6)} (${index + 2} of ${lines.length}).`,
        details: {
          cpt_code: line.cpt_code,
          amount_cents: line.amount_cents,
          siblings: lines.length,
        },
        dedupeKey: `revenue:dup:${line.id}`,
      });
    });
  }

  // 4. Visit duration that does not support the billed E/M level. Review only.
  for (const visit of input.visits) {
    const invoice = invoicesByVisit.get(visit.id);
    if (!invoice) continue;
    const tooShortForExtended = visit.em_level === "99215" && visit.duration_minutes < 30;
    const tooLongForBrief = visit.em_level === "99213" && visit.duration_minutes > 45;
    const newPatientTooShort = visit.em_level === "99204" && visit.duration_minutes < 30;
    if (!tooShortForExtended && !tooLongForBrief && !newPatientTooShort) continue;
    const line = input.invoiceLines.find((l) => l.invoice_id === invoice.id);
    leaks.push({
      id: `duration:${visit.id}`,
      kind: "duration_mismatch",
      entityType: "visit",
      entityId: visit.id,
      patientId: invoice.patient_id,
      visitId: visit.id,
      invoiceId: invoice.id,
      amountCents: line?.amount_cents ?? 0,
      summary: `Visit lasted ${visit.duration_minutes} minutes but was billed as ${visit.em_level}. Review only.`,
      details: {
        duration_minutes: visit.duration_minutes,
        em_level: visit.em_level,
        amount_cents: line?.amount_cents ?? 0,
      },
      dedupeKey: `revenue:duration:${visit.id}`,
    });
  }

  return leaks;
}

export function totalLeakage(items: LeakItem[]): number {
  return items.reduce((sum, item) => sum + item.amountCents, 0);
}

export interface AgingBuckets {
  current: number;
  d30: number;
  d60: number;
  d90: number;
  total: number;
}

export function agingBuckets(invoices: Invoice[], now: Date): AgingBuckets {
  const buckets: AgingBuckets = { current: 0, d30: 0, d60: 0, d90: 0, total: 0 };
  for (const invoice of invoices) {
    if (invoice.status !== "open" || invoice.balance_cents <= 0) continue;
    const ageDays = Math.floor((now.getTime() - new Date(invoice.issued_at).getTime()) / 86_400_000);
    if (ageDays < 30) buckets.current += invoice.balance_cents;
    else if (ageDays < 60) buckets.d30 += invoice.balance_cents;
    else if (ageDays < 90) buckets.d60 += invoice.balance_cents;
    else buckets.d90 += invoice.balance_cents;
    buckets.total += invoice.balance_cents;
  }
  return buckets;
}

export interface Reconciliation {
  completedVisits: number;
  invoicedVisits: number;
  paymentCount: number;
  billedCents: number;
  collectedCents: number;
  gapCents: number;
}

export function reconcile(input: {
  visits: Visit[];
  invoices: Invoice[];
  payments: Payment[];
  from: Date;
  to: Date;
}): Reconciliation {
  const inWindow = (iso: string) => {
    const t = new Date(iso).getTime();
    return t >= input.from.getTime() && t < input.to.getTime();
  };
  const visits = input.visits.filter((v) => inWindow(v.completed_at));
  const visitIds = new Set(visits.map((v) => v.id));
  const invoices = input.invoices.filter((i) => visitIds.has(i.visit_id) && i.status !== "void");
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const billed = invoices.reduce((sum, invoice) => sum + invoice.total_cents, 0);
  const payments = input.payments.filter(
    (payment) => invoiceIds.has(payment.invoice_id) && inWindow(payment.paid_at),
  );
  const collected = payments.reduce((sum, payment) => sum + payment.amount_cents, 0);
  return {
    completedVisits: visits.length,
    invoicedVisits: invoices.length,
    paymentCount: payments.length,
    billedCents: billed,
    collectedCents: collected,
    gapCents: Math.max(0, billed - collected),
  };
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
