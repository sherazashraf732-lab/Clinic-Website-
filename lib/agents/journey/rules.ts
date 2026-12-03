import { businessDaysSince } from "@/lib/agents/clock";
import type {
  Appointment,
  FollowUp,
  Invoice,
  InvoiceLine,
  LabFlag,
  Order,
  RoutingRule,
  Severity,
  Visit,
} from "@/lib/db/types";
import type { FindingInput } from "../types";

/**
 * Patient Journey Detective rules.
 *
 * These functions only ever look at administrative fields: status, dates and the
 * lab's own flag. There is no result text in the system to read.
 */

export interface JourneyThresholds {
  lab: number;
  imaging: number;
  referral: number;
}

export const DEFAULT_THRESHOLDS: JourneyThresholds = { lab: 3, imaging: 7, referral: 21 };

export function overdueSeverity(daysOverdue: number): Severity {
  if (daysOverdue >= 7) return "urgent";
  if (daysOverdue >= 3) return "high";
  if (daysOverdue >= 1) return "warn";
  return "info";
}

export function daysOverdue(iso: string, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
}

export function findMissingReports(
  orders: Order[],
  now: Date,
  thresholds: JourneyThresholds = DEFAULT_THRESHOLDS,
): FindingInput[] {
  return orders
    .filter((order) => {
      if (order.kind === "referral") return false;
      if (order.status !== "sent" && order.status !== "scheduled") return false;
      return new Date(order.expected_by).getTime() < now.getTime();
    })
    .map((order) => {
      const late = daysOverdue(order.expected_by, now);
      const expectedDays = thresholds[order.kind] ?? thresholds.lab;
      return {
        entityType: "order",
        entityId: order.id,
        patientId: order.patient_id,
        kind: "missing_report",
        severity: overdueSeverity(late),
        summary: `${order.kind === "lab" ? "Lab" : "Imaging"} report is ${late} day${late === 1 ? "" : "s"} past its expected date.`,
        details: {
          order_kind: order.kind,
          description: order.description,
          facility: order.receiving_facility,
          expected_by: order.expected_by,
          days_overdue: late,
          expected_days: expectedDays,
        },
        dedupeKey: `journey:missing:${order.id}`,
      } satisfies FindingInput;
    });
}

/** Severity for an unreviewed result, using the clinician-created routing rules. */
export function routingFor(flag: LabFlag, rules: RoutingRule[]): RoutingRule | undefined {
  if (!flag) return undefined;
  return rules.find((rule) => rule.active && rule.condition.lab_flag === flag);
}

export function resultSeverity(flag: LabFlag, rules: RoutingRule[]): Severity {
  const rule = routingFor(flag, rules);
  if (rule) return rule.action.priority;
  if (flag === "critical") return "urgent";
  if (flag === "abnormal") return "high";
  return "warn";
}

export function findUnreviewedResults(
  orders: Order[],
  now: Date,
  rules: RoutingRule[],
  timezone = "America/Chicago",
): FindingInput[] {
  return orders
    .filter((order) => {
      if (order.status !== "result_received" || order.reviewed_at) return false;
      if (!order.result_received_at) return false;
      return businessDaysSince(new Date(order.result_received_at), now, timezone) >= 2;
    })
    .map((order) => {
      const waiting = businessDaysSince(new Date(order.result_received_at!), now, timezone);
      const severity = resultSeverity(order.lab_flag, rules);
      const route = routingFor(order.lab_flag, rules);
      return {
        entityType: "order",
        entityId: order.id,
        patientId: order.patient_id,
        kind: "result_unreviewed",
        severity,
        summary: `${order.kind === "lab" ? "Lab" : "Imaging"} result received ${waiting} business days ago and is not reviewed. Lab flag: ${order.lab_flag ?? "not flagged"}.`,
        details: {
          order_kind: order.kind,
          description: order.description,
          lab_flag: order.lab_flag,
          received_at: order.result_received_at,
          business_days_waiting: waiting,
          route_to: route?.action.route_to ?? "ordering_clinician",
          priority: severity,
        },
        dedupeKey: `journey:unreviewed:${order.id}`,
      } satisfies FindingInput;
    });
}

export function findStuckReferrals(orders: Order[], now: Date, days = 7): FindingInput[] {
  return orders
    .filter((order) => {
      if (order.kind !== "referral") return false;
      if (order.status !== "sent") return false;
      return daysOverdue(order.ordered_at, now) >= days;
    })
    .map((order) => {
      const waiting = daysOverdue(order.ordered_at, now);
      return {
        entityType: "order",
        entityId: order.id,
        patientId: order.patient_id,
        kind: "referral_stuck",
        severity: waiting >= 21 ? "high" : "warn",
        summary: `Referral to ${order.receiving_facility} sent ${waiting} days ago with no scheduled appointment.`,
        details: {
          facility: order.receiving_facility,
          contact: order.receiving_contact,
          description: order.description,
          sent_at: order.ordered_at,
          days_waiting: waiting,
        },
        dedupeKey: `journey:referral:${order.id}`,
      } satisfies FindingInput;
    });
}

export function findMissedFollowUps(followUps: FollowUp[], now: Date): FindingInput[] {
  return followUps
    .filter((followUp) => {
      if (followUp.status !== "open") return false;
      if (followUp.linked_appointment_id) return false;
      const due = new Date(`${followUp.due_on}T23:59:59Z`);
      return due.getTime() < now.getTime();
    })
    .map((followUp) => {
      const daysLate = Math.max(
        1,
        Math.floor((now.getTime() - new Date(followUp.due_on).getTime()) / 86_400_000),
      );
      return {
        entityType: "follow_up",
        entityId: followUp.id,
        patientId: followUp.patient_id,
        kind: "follow_up_missed",
        severity: daysLate >= 14 ? "high" : "warn",
        summary: `Follow-up "${followUp.reason}" was due ${daysLate} days ago and has no appointment.`,
        details: { due_on: followUp.due_on, reason: followUp.reason, days_late: daysLate },
        dedupeKey: `journey:followup:${followUp.id}`,
      } satisfies FindingInput;
    });
}

/** Open loops grouped by kind, used by the dashboard and the owner summary. */
export function countOpenLoops(findings: Array<{ kind: string; status: string }>): Record<string, number> {
  return findings
    .filter((f) => f.status === "open")
    .reduce<Record<string, number>>((acc, finding) => {
      acc[finding.kind] = (acc[finding.kind] ?? 0) + 1;
      return acc;
    }, {});
}

export interface JourneyBeat {
  id: string;
  label: string;
  at: string;
  state: "done" | "waiting" | "overdue" | "cancelled";
  detail: string;
}

/** The ECG-style horizontal timeline on the patient page. */
export function buildJourneyBeats(input: {
  appointments: Appointment[];
  visits: Visit[];
  orders: Order[];
  followUps: FollowUp[];
  invoices: Invoice[];
  now: Date;
}): JourneyBeat[] {
  const beats: JourneyBeat[] = [];
  for (const appointment of input.appointments.slice(0, 3)) {
    const visit = input.visits.find((v) => v.appointment_id === appointment.id);
    beats.push({
      id: `appt-${appointment.id}`,
      label: visit ? "Visit completed" : appointment.status === "no_show" ? "No-show" : "Appointment",
      at: appointment.starts_at,
      state: visit ? "done" : appointment.status === "no_show" ? "overdue" : "waiting",
      detail: `${appointment.reason} · ${appointment.type}`,
    });
    for (const order of input.orders.filter((o) => o.visit_id === visit?.id)) {
      const late =
        !order.result_received_at && new Date(order.expected_by).getTime() < input.now.getTime();
      beats.push({
        id: `order-${order.id}`,
        label: `${order.kind === "lab" ? "Lab" : order.kind === "imaging" ? "Imaging" : "Referral"}: ${order.description}`,
        at: order.ordered_at,
        state:
          order.status === "reviewed" || order.status === "closed"
            ? "done"
            : late || order.status === "result_received"
              ? "overdue"
              : "waiting",
        detail:
          order.status === "result_received"
            ? `Result received${order.lab_flag ? ` · lab flag ${order.lab_flag}` : ""} · not reviewed`
            : `${order.status} · expected by ${new Date(order.expected_by).toLocaleDateString("en-US")}`,
      });
    }
  }
  for (const followUp of input.followUps.filter((f) => f.status === "open")) {
    beats.push({
      id: `followup-${followUp.id}`,
      label: "Follow-up due",
      at: followUp.due_on,
      state: new Date(followUp.due_on).getTime() < input.now.getTime() ? "overdue" : "waiting",
      detail: followUp.reason,
    });
  }
  return beats.sort((a, b) => a.at.localeCompare(b.at));
}

export function invoiceBalance(lines: InvoiceLine[]): number {
  return lines.reduce((sum, line) => sum + line.amount_cents, 0);
}
