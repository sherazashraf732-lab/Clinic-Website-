import Link from "next/link";
import { DashHeader, Empty, KindBadge, Panel, SeverityBadge, Stat } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { clinicianName, patientName } from "@/lib/db/repo";
import { requireRole } from "@/lib/auth/server";
import {
  agingBuckets,
  detectLeaks,
  formatCents,
  reconcile,
  totalLeakage,
} from "@/lib/agents/revenue/rules";
import { addDays, startOfDay } from "@/lib/agents/clock";
import { money } from "@/lib/dashboard/format";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Revenue" };

export default function RevenuePage() {
  requireRole(["owner", "clinician", "billing"]);
  const db = getDb();
  const now = clinicNow();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const leaks = detectLeaks({
    visits: db.visits.filter((visit) => new Date(visit.completed_at) >= addDays(monthStart, -1)),
    invoices: db.invoices,
    invoiceLines: db.invoice_lines,
    now,
  });
  const leakage = totalLeakage(leaks);
  const aging = agingBuckets(db.invoices, now);
  const reconciliation = reconcile({
    visits: db.visits,
    invoices: db.invoices,
    payments: db.payments,
    from: addDays(startOfDay(now), -30),
    to: now,
  });

  const byKind = leaks.reduce<Record<string, { count: number; cents: number }>>((acc, leak) => {
    const entry = acc[leak.kind] ?? { count: 0, cents: 0 };
    entry.count += 1;
    entry.cents += leak.amountCents;
    acc[leak.kind] = entry;
    return acc;
  }, {});

  return (
    <div>
      <DashHeader
        eyebrow="Revenue Leak Detective"
        title="Estimated leakage this month"
        description="Administrative gaps only: unbilled visits, missing codes, duplicates and duration mismatches. Nothing is submitted, changed or sent to an insurer without a person."
        actions={
          <Link
            href="/dashboard/approvals"
            className="inline-flex min-h-[34px] items-center border border-ink/20 px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/50"
          >
            Review proposed fixes
          </Link>
        }
      />

      <div className="grid gap-2.5 md:grid-cols-4">
        <div className="dash-panel border-l-2 border-l-accent p-3.5">
          <span className="dash-label">Estimated leakage</span>
          <span className="readout mt-1 block text-[2rem] leading-none text-accent-text">
            {formatCents(leakage)}
          </span>
          <span className="mt-1 block text-[11px] text-ink-mute">{leaks.length} items to review</span>
        </div>
        <Stat label="Billed · 30 days" value={money(reconciliation.billedCents)} sub={`${reconciliation.invoicedVisits} invoiced visits`} />
        <Stat label="Collected · 30 days" value={money(reconciliation.collectedCents)} tone="open" sub={`${reconciliation.completedVisits} completed visits`} />
        <Stat label="Open balance" value={money(aging.total)} tone={aging.total ? "urgent" : "default"} sub="30 / 60 / 90+ aging" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Panel title="Leakage by kind">
          <ul className="space-y-2">
            {Object.entries(byKind).length === 0 ? (
              <Empty>No leaks detected this month.</Empty>
            ) : (
              Object.entries(byKind).map(([kind, value]) => (
                <li key={kind} className="flex items-center justify-between gap-2 border-b border-ink/10 pb-1.5 last:border-0">
                  <span className="flex items-center gap-2">
                    <KindBadge kind={kind} />
                    <span className="text-[11.5px] text-ink-mute">{value.count} items</span>
                  </span>
                  <span className="readout text-[12.5px] text-ink">{formatCents(value.cents)}</span>
                </li>
              ))
            )}
          </ul>
          <p className="mt-3 border-t border-ink/10 pt-2 text-[11px] text-ink-mute">
            Demo data is planted to total about $4,800 this month, so the owner summary and the
            revenue page agree.
          </p>
        </Panel>

        <Panel title="Aging (open balances)">
          <table className="dash-table">
            <tbody>
              {[
                ["Current", aging.current],
                ["30+ days", aging.d30],
                ["60+ days", aging.d60],
                ["90+ days", aging.d90],
              ].map(([label, value]) => (
                <tr key={String(label)}>
                  <td className="text-[12px] text-ink-soft">{label}</td>
                  <td className="readout text-right text-[12px] text-ink">{formatCents(Number(value))}</td>
                </tr>
              ))}
              <tr>
                <td className="text-[12px] font-medium text-ink">Total</td>
                <td className="readout text-right text-[12px] font-medium text-ink">
                  {formatCents(aging.total)}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-ink-mute">
            Reconciliation gap (billed − collected, 30 days):{" "}
            <span className="readout text-ink">{money(reconciliation.gapCents)}</span>
          </p>
        </Panel>
      </div>

      <Panel title="Every item, with the reason" className="mt-4">
        {leaks.length === 0 ? (
          <Empty>Clean month so far. The agent runs again at 6 AM.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Kind</th>
                  <th>Patient</th>
                  <th>Why</th>
                  <th>Clinician</th>
                  <th className="text-right">At risk</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaks.slice(0, 40).map((leak) => {
                  const invoice = db.invoices.find((i) => i.id === leak.invoiceId);
                  const visit = db.visits.find((v) => v.id === leak.visitId);
                  const appointment = visit
                    ? db.appointments.find((a) => a.id === visit.appointment_id)
                    : undefined;
                  return (
                    <tr key={leak.id}>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <KindBadge kind={leak.kind} />
                          <SeverityBadge severity={(leak.kind === "unbilled_visit" ? "high" : "warn") as Severity} />
                        </div>
                      </td>
                      <td className="text-[12px]">
                        {patientName(leak.patientId || appointment?.patient_id)}
                      </td>
                      <td className="max-w-[380px] text-[12px] leading-snug text-ink-soft">
                        {leak.summary}
                      </td>
                      <td className="text-[11.5px] text-ink-mute">
                        {appointment ? clinicianName(appointment.clinician_id) : "—"}
                      </td>
                      <td className="readout text-right text-[12px] text-ink">
                        {formatCents(leak.amountCents)}
                      </td>
                      <td className="text-[11px] text-ink-mute">
                        {invoice ? "Invoice " + invoice.id.slice(-4) : "No invoice"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="mt-3 max-w-3xl text-[11px] leading-relaxed text-ink-mute">
        The agent proposes a correction with a before/after preview. Approving it records the
        decision in the audit log; a biller still applies the change in the billing system. This
        product never submits claims, changes an amount on its own, or contacts an insurer.
      </p>
    </div>
  );
}
