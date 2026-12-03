import { clinicNow, getDb, mutateDb, rowBase } from "@/lib/db/mock-store";
import { appendStopFooter, canSend } from "./guard";
import { MESSAGING_PROVIDER } from "@/lib/env";
import { writeAudit } from "@/lib/audit";
import type { Message, MessageChannel } from "@/lib/db/types";
import { clinic } from "@/lib/db/repo";

/**
 * Messaging seam.
 *
 * `outbox` (default) stores every message and shows it in the dashboard's
 * simulated phone and inbox. `twilio` and `resend` are production adapters that
 * are deliberately not wired to real credentials in the demo.
 *
 * TODO(prod): Twilio A2P 10DLC, HIPAA-eligible email, delivery receipts and
 * inbound webhooks with signature verification.
 */

export interface OutboundResult {
  status: Message["status"];
  message: Message | null;
  reason?: string;
}

function storeMessage(input: {
  patientId: string | null;
  to: string;
  channel: MessageChannel;
  direction: "out" | "in";
  body: string;
  status: Message["status"];
  blockReason?: string | null;
  templateKey?: string | null;
  agentRunId?: string | null;
  approvalId?: string | null;
  scheduledFor?: string | null;
}): Message {
  return mutateDb((db) => {
    const row: Message = {
      ...rowBase(db.clinics[0].id),
      patient_id: input.patientId,
      to: input.to,
      channel: input.channel,
      direction: input.direction,
      body: input.body,
      status: input.status,
      block_reason: input.blockReason ?? null,
      template_key: input.templateKey ?? null,
      agent_run_id: input.agentRunId ?? null,
      approval_id: input.approvalId ?? null,
      scheduled_for: input.scheduledFor ?? null,
    };
    db.messages.push(row);
    return row;
  });
}

export async function sendMessage(input: {
  patientId: string;
  channel: "sms" | "email";
  body: string;
  templateKey: string;
  approvedTemplate: boolean;
  agentRunId?: string | null;
  approvalId?: string | null;
  at?: Date;
  bypassQuietHours?: boolean;
  /** Only the fixed emergency reply may bypass consent. */
  bypassConsent?: boolean;
}): Promise<OutboundResult> {
  const patientRow = getDb().patients.find((p) => p.id === input.patientId);
  const consents = getDb().consents.filter((c) => c.patient_id === input.patientId);
  const at = input.at ?? clinicNow();
  const clinicRow = clinic();

  if (!patientRow) return { status: "blocked", message: null, reason: "No patient on file" };
  const to = input.channel === "sms" ? patientRow.phone : patientRow.email;
  const body = input.channel === "sms" ? appendStopFooter(input.body) : input.body;

  const decision = input.bypassConsent
    ? { allowed: true as const, scheduledFor: at }
    : canSend({
        patient: patientRow,
        consents,
        channel: input.channel,
        at,
        timezone: clinicRow.timezone,
        approvedTemplate: input.approvedTemplate,
        bypassQuietHours: input.bypassQuietHours,
      });

  if (!decision.allowed) {
    const blocked = storeMessage({
      patientId: patientRow.id,
      to,
      channel: input.channel,
      direction: "out",
      body,
      status: "blocked",
      blockReason: decision.reason,
      templateKey: input.templateKey,
      agentRunId: input.agentRunId,
      approvalId: input.approvalId,
    });
    writeAudit({
      actorType: "system",
      actorId: "messaging",
      action: "message.blocked",
      entityType: "message",
      entityId: blocked.id,
      after: { reason: decision.reason, channel: input.channel },
      at: at.toISOString(),
    });
    return { status: "blocked", message: blocked, reason: decision.reason };
  }

  const scheduled = decision.scheduledFor;
  const queued = scheduled.getTime() > at.getTime() + 1000;
  const row = storeMessage({
    patientId: patientRow.id,
    to,
    channel: input.channel,
    direction: "out",
    body,
    status: queued ? "queued" : "sent",
    templateKey: input.templateKey,
    agentRunId: input.agentRunId,
    approvalId: input.approvalId,
    scheduledFor: queued ? scheduled.toISOString() : null,
  });

  writeAudit({
    actorType: "agent",
    actorId: input.agentRunId ?? "staff",
    action: queued ? "message.queued" : "message.sent",
    entityType: "message",
    entityId: row.id,
    after: {
      channel: input.channel,
      template: input.templateKey,
      provider: MESSAGING_PROVIDER,
      scheduled_for: row.scheduled_for,
    },
    at: at.toISOString(),
  });

  if (MESSAGING_PROVIDER === "twilio" || MESSAGING_PROVIDER === "resend") {
    // TODO(prod): call the provider, persist the provider id and receipts.
    // Deliberately a no-op here so the demo can never message a real person.
  }

  return { status: row.status, message: row };
}

export function recordInbound(input: {
  patientId: string;
  channel: "sms" | "email";
  body: string;
  at?: Date;
}): Message {
  const at = input.at ?? clinicNow();
  const row = storeMessage({
    patientId: input.patientId,
    to: process.env.TWILIO_FROM_NUMBER || "+15125550144",
    channel: input.channel,
    direction: "in",
    body: input.body,
    status: "delivered",
  });
  writeAudit({
    actorType: "system",
    actorId: "inbound",
    action: "message.received",
    entityType: "message",
    entityId: row.id,
    after: { channel: input.channel },
    at: at.toISOString(),
  });
  return row;
}

export function revokeConsent(patientId: string, type: "sms" | "email", at = clinicNow()): void {
  mutateDb((db) => {
    const consent = db.consents.find(
      (c) => c.patient_id === patientId && c.type === type && !c.revoked_at,
    );
    if (consent) consent.revoked_at = at.toISOString();
  });
  writeAudit({
    actorType: "system",
    actorId: "inbound",
    action: "consent.revoked",
    entityType: "consent",
    entityId: patientId,
    after: { type },
    at: at.toISOString(),
  });
}

/**
 * Outbound to a facility (referral status, fax cover page). Always the result of
 * an approved action — there is no automatic send path.
 */
export async function sendExternalMessage(input: {
  to: string;
  channel: "email" | "fax";
  subject: string;
  body: string;
  templateKey: string;
  approvalId: string;
  agentRunId: string;
  at: Date;
  facility?: string;
}): Promise<OutboundResult> {
  const clinicRow = clinic();
  const body =
    input.channel === "email" ? `Subject: ${input.subject}\n\n${input.body}` : input.body;
  const row = storeMessage({
    patientId: null,
    to: input.to,
    channel: input.channel,
    direction: "out",
    body,
    status: "sent",
    templateKey: input.templateKey,
    agentRunId: input.agentRunId,
    approvalId: input.approvalId,
  });
  writeAudit({
    actorType: "agent",
    actorId: input.agentRunId,
    action: "message.external_sent",
    entityType: "message",
    entityId: row.id,
    after: { facility: input.facility ?? "", channel: input.channel, template: input.templateKey },
    at: input.at.toISOString(),
  });
  void clinicRow;
  return { status: row.status, message: row };
}
