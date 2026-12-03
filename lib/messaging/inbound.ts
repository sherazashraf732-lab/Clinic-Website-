import { mutateDb, rowBase, clinicNow } from "@/lib/db/mock-store";
import { patient as findPatient } from "@/lib/db/repo";
import { writeAudit } from "@/lib/audit";
import { recordInbound, revokeConsent, sendMessage } from "./index";
import {
  EMERGENCY_REPLY,
  emergencyLabel,
  isAffirmative,
  isStopMessage,
} from "./guard";
import { acceptWaitlistOffer } from "@/lib/agents/noshow/waitlist";
import type { Task } from "@/lib/db/types";

/**
 * Simulated inbound messages from the dashboard's outbox.
 *
 * Three paths are handled in code, never by a language model:
 *  1. Emergency phrases → fixed 911 reply + Urgent staff task.
 *  2. STOP → consent revoked, audited.
 *  3. YES → the patient's held waitlist slot is booked.
 */

export type InboundOutcome =
  | { kind: "emergency"; label: string; reply: string }
  | { kind: "stop" }
  | { kind: "waitlist_booked"; appointmentId: string }
  | { kind: "waitlist_expired" }
  | { kind: "none" };

export async function handleInbound(input: {
  patientId: string;
  body: string;
  at?: Date;
}): Promise<InboundOutcome> {
  const at = input.at ?? clinicNow();
  const patient = findPatient(input.patientId);
  if (!patient) return { kind: "none" };

  recordInbound({ patientId: patient.id, channel: "sms", body: input.body, at });

  const emergency = emergencyLabel(input.body);
  if (emergency) {
    await sendMessage({
      patientId: patient.id,
      channel: "sms",
      body: EMERGENCY_REPLY,
      templateKey: "emergency_reply",
      approvedTemplate: false,
      bypassConsent: true,
      bypassQuietHours: true,
      at,
    });

    mutateDb((db) => {
      const task: Task = {
        ...rowBase(db.clinics[0].id),
        assigned_role: "front_desk",
        assigned_profile_id: null,
        title: `URGENT: possible ${emergency} — call patient now`,
        detail: `Inbound message from ${patient.first_name} ${patient.last_name} matched the emergency phrase list. Fixed 911 reply sent. A staff member must call immediately.`,
        priority: "urgent",
        due_at: at.toISOString(),
        status: "open",
        source_finding_id: null,
      };
      db.tasks.push(task);
    });

    writeAudit({
      actorType: "system",
      actorId: "inbound-guard",
      action: "emergency.detected",
      entityType: "patient",
      entityId: patient.id,
      after: { label: emergency, fixed_reply: true },
      at: at.toISOString(),
    });
    return { kind: "emergency", label: emergency, reply: EMERGENCY_REPLY };
  }

  if (isStopMessage(input.body)) {
    revokeConsent(patient.id, "sms", at);
    return { kind: "stop" };
  }

  if (isAffirmative(input.body)) {
    const result = acceptWaitlistOffer(patient.id, at);
    return result;
  }

  return { kind: "none" };
}
