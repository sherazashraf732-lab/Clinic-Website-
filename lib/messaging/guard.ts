import { isQuietHours, nextSendableMoment } from "@/lib/agents/clock";
import type { Consent, Patient } from "@/lib/db/types";

/**
 * TCPA and safety guard. Pure functions, unit tested, used by every send path.
 */

export const STOP_FOOTER = "Reply STOP to opt out.";

/** Emergency phrasing a patient might send. Case-insensitive, word-boundary aware. */
const EMERGENCY_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(chest pain|chest pressure|crushing chest)\b/i, label: "chest pain" },
  { pattern: /\b(can'?t breathe|cannot breathe|short(ness)? of breath|gasping|choking)\b/i, label: "breathing difficulty" },
  { pattern: /\b(suicid(e|al)|kill myself|end my life|self[ -]harm)\b/i, label: "suicidal ideation" },
  { pattern: /\b(overdose|overdosed|took too many pills)\b/i, label: "overdose" },
  { pattern: /\b(stroke|face drooping|slurred speech)\b/i, label: "stroke symptoms" },
  { pattern: /\b(severe bleeding|bleeding heavily|won'?t stop bleeding)\b/i, label: "severe bleeding" },
  { pattern: /\b(unconscious|unresponsive|passed out|not waking)\b/i, label: "loss of consciousness" },
  { pattern: /\b(allergic reaction|anaphylaxis|throat swelling|swollen throat)\b/i, label: "anaphylaxis" },
  { pattern: /\b(seizure|convulsion)\b/i, label: "seizure" },
];

export const EMERGENCY_REPLY =
  "If this is an emergency, call 911 now. This line is not monitored for emergencies.";

export function emergencyLabel(body: string): string | null {
  for (const entry of EMERGENCY_PATTERNS) {
    if (entry.pattern.test(body)) return entry.label;
  }
  return null;
}

export function isEmergencyMessage(body: string): boolean {
  return emergencyLabel(body) !== null;
}

export function isStopMessage(body: string): boolean {
  return /^(stop|unsubscribe|opt[ -]?out|quit)\b[.! ]*$/i.test(body.trim());
}

export function isAffirmative(body: string): boolean {
  return /^\s*(yes|y|yeah|yep|sure|ok|okay|confirm|si|sí)\b[.! ]*$/i.test(body);
}

export function appendStopFooter(body: string): string {
  if (body.includes(STOP_FOOTER)) return body;
  return `${body.trim()} ${STOP_FOOTER}`;
}

export function hasActiveConsent(consents: Consent[], patientId: string, type: Consent["type"]): boolean {
  return consents.some((c) => c.patient_id === patientId && c.type === type && !c.revoked_at);
}

export type SendDecision =
  | { allowed: true; scheduledFor: Date }
  | { allowed: false; reason: string };

/**
 * The one place that decides whether an outbound message may leave the clinic.
 * `approvedTemplate` is true only for templates a clinician has approved; those
 * may send automatically when consent exists.
 */
export function canSend(input: {
  patient: Patient | undefined;
  consents: Consent[];
  channel: "sms" | "email";
  at: Date;
  timezone: string;
  approvedTemplate: boolean;
  bypassQuietHours?: boolean;
}): SendDecision {
  const { patient, consents, channel, at, timezone } = input;
  if (!patient) return { allowed: false, reason: "No patient on file" };
  if (patient.is_demo !== true) {
    // The demo must never message a real person.
    return { allowed: false, reason: "Not a demo patient" };
  }
  if (!hasActiveConsent(consents, patient.id, channel)) {
    return {
      allowed: false,
      reason: channel === "sms" ? "No SMS consent on file" : "No email consent on file",
    };
  }
  if (channel === "sms" && !input.approvedTemplate) {
    return { allowed: false, reason: "SMS requires a staff-approved template" };
  }
  if (channel === "sms" && !input.bypassQuietHours && isQuietHours(at, timezone)) {
    return { allowed: true, scheduledFor: nextSendableMoment(at, timezone) };
  }
  return { allowed: true, scheduledFor: at };
}

/** Fill {{placeholders}} from a plain map. Missing values stay visible for review. */
export function renderTemplate(body: string, values: Record<string, string | number>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const value = values[key];
    return value === undefined || value === null ? `{{${key}}}` : String(value);
  });
}
