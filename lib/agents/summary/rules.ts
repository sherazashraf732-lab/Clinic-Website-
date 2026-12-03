import { addDays, dateKey, endOfDay, startOfDay } from "@/lib/agents/clock";
import type { ClinicDb } from "@/lib/db/types";

/**
 * Owner Daily Summary metrics. Every number is computed here from SQL-shaped
 * rows; the language model, when enabled, receives this JSON and nothing else.
 */

export interface TrendPoint {
  date: string;
  visits: number;
  noShows: number;
  newPatients: number;
  billedCents: number;
  collectedCents: number;
}

export interface SummaryMetrics {
  date: string;
  visitsCompleted: number;
  noShows: number;
  newPatients: number;
  billedCents: number;
  collectedCents: number;
  openLoops: Record<string, number>;
  pendingApprovals: number;
  urgentItems: Array<{ title: string; severity: string; kind: string }>;
  trend7d: TrendPoint[];
}

export function buildMetrics(db: ClinicDb, now: Date, timezone: string): SummaryMetrics {
  const yesterday = addDays(now, -1);
  const from = startOfDay(yesterday, timezone);
  const to = endOfDay(yesterday, timezone);
  const inDay = (iso: string) => {
    const t = new Date(iso).getTime();
    return t >= from.getTime() && t <= to.getTime();
  };

  const dayAppointments = db.appointments.filter((a) => inDay(a.starts_at));
  const visits = db.visits.filter((v) => inDay(v.completed_at));
  const visitIds = new Set(visits.map((v) => v.id));
  const invoices = db.invoices.filter((i) => visitIds.has(i.visit_id) && i.status !== "void");
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const billedCents = invoices.reduce((sum, invoice) => sum + invoice.total_cents, 0);
  const collectedCents = db.payments
    .filter((p) => invoiceIds.has(p.invoice_id) && inDay(p.paid_at))
    .reduce((sum, payment) => sum + payment.amount_cents, 0);

  const openFindings = db.agent_findings.filter((f) => f.status === "open");
  const openLoops = openFindings.reduce<Record<string, number>>((acc, finding) => {
    acc[finding.kind] = (acc[finding.kind] ?? 0) + 1;
    return acc;
  }, {});

  const severityOrder = { urgent: 0, high: 1, warn: 2, info: 3 } as const;
  const urgentItems = openFindings
    .slice()
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    .slice(0, 3)
    .map((finding) => ({ title: finding.summary, severity: finding.severity, kind: finding.kind }));

  const trend7d: TrendPoint[] = [];
  for (let offset = 7; offset >= 1; offset -= 1) {
    const day = addDays(now, -offset);
    const dayFrom = startOfDay(day, timezone);
    const dayTo = endOfDay(day, timezone);
    const inWindow = (iso: string) => {
      const t = new Date(iso).getTime();
      return t >= dayFrom.getTime() && t <= dayTo.getTime();
    };
    const dayVisits = db.visits.filter((v) => inWindow(v.completed_at));
    const dayVisitIds = new Set(dayVisits.map((v) => v.id));
    const dayInvoices = db.invoices.filter((i) => dayVisitIds.has(i.visit_id));
    const dayInvoiceIds = new Set(dayInvoices.map((i) => i.id));
    trend7d.push({
      date: dateKey(day, timezone),
      visits: dayVisits.length,
      noShows: db.appointments.filter((a) => a.status === "no_show" && inWindow(a.starts_at)).length,
      newPatients: db.appointments.filter((a) => a.type === "New patient" && inWindow(a.starts_at))
        .length,
      billedCents: dayInvoices.reduce((sum, i) => sum + i.total_cents, 0),
      collectedCents: db.payments
        .filter((p) => dayInvoiceIds.has(p.invoice_id) && inWindow(p.paid_at))
        .reduce((sum, p) => sum + p.amount_cents, 0),
    });
  }

  return {
    date: dateKey(yesterday, timezone),
    visitsCompleted: visits.length,
    noShows: dayAppointments.filter((a) => a.status === "no_show").length,
    newPatients: dayAppointments.filter((a) => a.type === "New patient").length,
    billedCents,
    collectedCents,
    openLoops,
    pendingApprovals: db.approvals.filter((a) => a.status === "pending").length,
    urgentItems,
    trend7d,
  };
}

function money(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/** The always-available fallback narrative. Deterministic, no model involved. */
export function templateNarrative(metrics: SummaryMetrics): string {
  const loops = Object.values(metrics.openLoops).reduce((sum, count) => sum + count, 0);
  const topLoop = Object.entries(metrics.openLoops).sort((a, b) => b[1] - a[1])[0];
  const loopPhrase = topLoop
    ? ` The largest group is ${topLoop[0].replaceAll("_", " ")} at ${topLoop[1]}.`
    : "";
  return [
    `Yesterday the clinic completed ${metrics.visitsCompleted} visits, with ${metrics.noShows} no-shows and ${metrics.newPatients} new patients seen.`,
    `Billing issued ${money(metrics.billedCents)} and collected ${money(metrics.collectedCents)} on those visits.`,
    `There are ${loops} open journey loops and ${metrics.pendingApprovals} items waiting for approval.${loopPhrase}`,
    metrics.urgentItems.length
      ? `The most urgent item: ${metrics.urgentItems[0].title}`
      : `No urgent items were flagged.`,
    `All figures come from the clinic database, not from a language model.`,
  ].join(" ");
}
