import { addDays } from "@/lib/agents/clock";
import { getDb } from "@/lib/db/mock-store";
import { writeAudit } from "@/lib/audit";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "../types";
import type { Approval, InvoiceLine } from "@/lib/db/types";
import { detectLeaks } from "./rules";

/**
 * Revenue Leak Detective. Estimates administrative leakage from planted demo
 * data and proposes corrections for a human to approve. It never changes a code
 * or an amount by itself, never submits a claim, and never contacts an insurer.
 */

function patientForVisit(visitId: string | null): string {
  if (!visitId) return "";
  const db = getDb();
  const visit = db.visits.find((v) => v.id === visitId);
  if (!visit) return "";
  const appointment = db.appointments.find((a) => a.id === visit.appointment_id);
  return appointment?.patient_id ?? "";
}

const revenue: Agent = {
  key: "revenue",
  name: "Revenue Leak Detective",
  defaultSchedule: "0 6 * * *",

  async detect(ctx: AgentContext): Promise<FindingInput[]> {
    const db = getDb();
    const monthStart = new Date(ctx.now.getFullYear(), ctx.now.getMonth(), 1);
    const leaks = detectLeaks({
      visits: db.visits.filter((visit) => new Date(visit.completed_at) >= addDays(monthStart, -1)),
      invoices: db.invoices,
      invoiceLines: db.invoice_lines,
      now: ctx.now,
    });

    return leaks.map((leak) => ({
      entityType: leak.entityType,
      entityId: leak.entityId,
      patientId: leak.patientId || patientForVisit(leak.visitId),
      kind: leak.kind,
      severity: leak.kind === "unbilled_visit" ? "high" : "warn",
      summary: leak.summary,
      details: { ...leak.details, amount_cents: leak.amountCents, invoice_id: leak.invoiceId },
      dedupeKey: leak.dedupeKey,
    }));
  },

  async propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]> {
    const db = getDb();
    const amount = Number(finding.details.amount_cents ?? 0);
    const dollars = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount / 100);

    if (finding.kind === "unbilled_visit") {
      return [
        {
          actionType: "staff_call",
          payload: { visitId: finding.entityId },
          preview: `Billing task: create an invoice for ${dollars}. Nothing is billed until a person reviews it.`,
          task: {
            title: `Create a missing invoice (${dollars})`,
            detail: `A completed visit has no invoice. Draft it from the visit note and confirm the E/M level. This system never bills automatically.`,
            assignedRole: "billing",
            priority: "high",
            dueAt: new Date(ctx.now.getTime() + 24 * 60 * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "missing_code" && finding.details.invoice_id) {
      const line = db.invoice_lines.find((l) => l.id === finding.entityId);
      if (!line) return [];
      const missing = finding.details.missing === "cpt_code" ? "CPT code" : "ICD-10 code";
      return [
        {
          actionType: "correct_invoice_line",
          payload: {
            invoiceLineId: line.id,
            before: { cpt_code: line.cpt_code, icd10_codes: line.icd10_codes },
            proposed: {
              cpt_code: line.cpt_code ?? "99499",
              icd10_codes: line.icd10_codes.length ? line.icd10_codes : ["Z00.00"],
            },
            note: `Add the missing ${missing}. A biller must confirm the code before it is used.`,
          },
          preview: `Invoice line "${line.description}" is missing a ${missing}. Proposed placeholder: CPT ${line.cpt_code ?? "99499"}, ICD-10 ${line.icd10_codes.join(", ") || "Z00.00"}. Review before applying.`,
        },
      ];
    }

    if (finding.kind === "duplicate_line" && finding.details.invoice_id) {
      return [
        {
          actionType: "correct_invoice_line",
          payload: {
            invoiceLineId: finding.entityId,
            before: { amount_cents: amount },
            proposed: { remove: true },
            note: "Remove the duplicate line. A biller confirms before the invoice changes.",
          },
          preview: `Remove a possible duplicate line (${dollars}) from the invoice. Preview only; a person applies it.`,
        },
      ];
    }

    if (finding.kind === "duration_mismatch") {
      return [
        {
          actionType: "staff_call",
          payload: { visitId: finding.entityId },
          preview: "Flag for a coding review. The system never changes a billed code.",
          task: {
            title: "Coding review: visit duration vs E/M level",
            detail: `${finding.summary} Review the note and the billed level with a clinician or certified coder.`,
            assignedRole: "billing",
            priority: "normal",
            dueAt: new Date(ctx.now.getTime() + 3 * 86_400_000),
          },
        },
      ];
    }

    return [];
  },

  async execute(ctx: AgentContext, approval: Approval): Promise<void> {
    // Approving a correction records the decision and the proposed values. It
    // still does not alter the invoice: a biller applies it in the billing system.
    const payload = approval.payload as { invoiceLineId?: string };
    writeAudit({
      actorType: "agent",
      actorId: "revenue",
      action: "invoice_correction.approved",
      entityType: "invoice_line",
      entityId: payload.invoiceLineId ?? approval.id,
      after: { approval_id: approval.id, note: approval.decision_note ?? "approved for manual application" },
      at: ctx.now.toISOString(),
    });
  },
};

export default revenue;

/** Apply preview only — used by the revenue page to show a before/after line. */
export function linePreview(line: InvoiceLine) {
  return {
    description: line.description,
    cpt: line.cpt_code ?? "—",
    icd: line.icd10_codes.join(", ") || "—",
    amount: line.amount_cents,
  };
}
