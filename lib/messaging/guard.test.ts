import { describe, expect, it } from "vitest";
import {
  EMERGENCY_REPLY,
  appendStopFooter,
  canSend,
  emergencyLabel,
  isAffirmative,
  isStopMessage,
  renderTemplate,
} from "./guard";
import { atLocalTime, isQuietHours } from "@/lib/agents/clock";
import { patient } from "@/lib/agents/test-utils";

const consents = [
  {
    id: "c1",
    clinic_id: "clinic-1",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    patient_id: "p1",
    type: "sms" as const,
    granted_at: "2026-01-01T00:00:00.000Z",
    revoked_at: null,
    source: "intake",
    document_ref: null,
  },
];

const daytime = atLocalTime("2026-12-03", 10 * 60);
const night = atLocalTime("2026-12-03", 22 * 60);

describe("canSend", () => {
  it("allows an approved template with consent during the day", () => {
    const result = canSend({
      patient: patient(),
      consents,
      channel: "sms",
      at: daytime,
      timezone: "America/Chicago",
      approvedTemplate: true,
    });
    expect(result.allowed).toBe(true);
  });

  it("blocks SMS without consent", () => {
    const result = canSend({
      patient: patient(),
      consents: [],
      channel: "sms",
      at: daytime,
      timezone: "America/Chicago",
      approvedTemplate: true,
    });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toMatch(/consent/i);
  });

  it("blocks SMS that is not from an approved template", () => {
    const result = canSend({
      patient: patient(),
      consents,
      channel: "sms",
      at: daytime,
      timezone: "America/Chicago",
      approvedTemplate: false,
    });
    expect(result.allowed).toBe(false);
  });

  it("blocks messaging a non-demo patient", () => {
    const result = canSend({
      patient: patient("p2", { is_demo: false }),
      consents: [{ ...consents[0], patient_id: "p2" }],
      channel: "sms",
      at: daytime,
      timezone: "America/Chicago",
      approvedTemplate: true,
    });
    expect(result.allowed).toBe(false);
  });

  it("queues a quiet-hours message for 8 AM", () => {
    const result = canSend({
      patient: patient(),
      consents,
      channel: "sms",
      at: night,
      timezone: "America/Chicago",
      approvedTemplate: true,
    });
    expect(result.allowed).toBe(true);
    if (result.allowed) {
      expect(result.scheduledFor.getTime()).toBeGreaterThan(night.getTime());
      const hour = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour: "2-digit",
        hour12: false,
      }).format(result.scheduledFor);
      expect(hour).toBe("08");
    }
  });
});

describe("quiet hours", () => {
  it("starts at exactly 9 PM and ends at 8 AM", () => {
    expect(isQuietHours(atLocalTime("2026-12-03", 20 * 60 + 59))).toBe(false);
    expect(isQuietHours(atLocalTime("2026-12-03", 21 * 60))).toBe(true);
    expect(isQuietHours(atLocalTime("2026-12-03", 7 * 60 + 59))).toBe(true);
    expect(isQuietHours(atLocalTime("2026-12-03", 8 * 60))).toBe(false);
  });
});

describe("TCPA copy", () => {
  it("appends the STOP footer exactly once", () => {
    expect(appendStopFooter("Hello")).toBe("Hello Reply STOP to opt out.");
    expect(appendStopFooter(appendStopFooter("Hello"))).toBe("Hello Reply STOP to opt out.");
  });

  it("recognises STOP and unsubscribe variants", () => {
    expect(isStopMessage("STOP")).toBe(true);
    expect(isStopMessage("unsubscribe")).toBe(true);
    expect(isStopMessage("opt out")).toBe(true);
    expect(isStopMessage("please stop by")).toBe(false);
  });

  it("recognises simple affirmative replies", () => {
    expect(isAffirmative("YES")).toBe(true);
    expect(isAffirmative("yes.")).toBe(true);
    expect(isAffirmative("si")).toBe(true);
    expect(isAffirmative("yes please")).toBe(false);
  });
});

describe("emergency phrases", () => {
  it("detects chest pain, breathing and self-harm", () => {
    expect(emergencyLabel("I have chest pain")).toBe("chest pain");
    expect(emergencyLabel("I can't breathe")).toBe("breathing difficulty");
    expect(emergencyLabel("I want to kill myself")).toBe("suicidal ideation");
    expect(emergencyLabel("my son took too many pills")).toBe("overdose");
  });

  it("does not fire on ordinary scheduling language", () => {
    expect(emergencyLabel("Can I come in earlier for my follow-up?")).toBeNull();
    expect(emergencyLabel("My follow-up is better today")).toBeNull();
  });

  it("uses a fixed reply that names 911", () => {
    expect(EMERGENCY_REPLY).toContain("911");
  });
});

describe("renderTemplate", () => {
  it("fills placeholders and leaves unknown ones visible", () => {
    expect(renderTemplate("Hi {{name}}, see {{clinician}}", { name: "Sam" })).toBe(
      "Hi Sam, see {{clinician}}",
    );
  });
});
