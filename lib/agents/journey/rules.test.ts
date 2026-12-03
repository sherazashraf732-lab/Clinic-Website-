import { describe, expect, it } from "vitest";
import { findMissingReports, findMissedFollowUps, findStuckReferrals, findUnreviewedResults, overdueSeverity, resultSeverity, routingFor } from "./rules";
import { NOW, followUp, order, routingRule } from "@/lib/agents/test-utils";

describe("overdueSeverity", () => {
  it("rises with the number of days late", () => {
    expect(overdueSeverity(0)).toBe("info");
    expect(overdueSeverity(1)).toBe("warn");
    expect(overdueSeverity(3)).toBe("high");
    expect(overdueSeverity(7)).toBe("urgent");
    expect(overdueSeverity(30)).toBe("urgent");
  });
});

describe("findMissingReports", () => {
  it("flags a lab past its expected date", () => {
    const findings = findMissingReports([order("o1")], NOW);
    expect(findings).toHaveLength(1);
    expect(findings[0].kind).toBe("missing_report");
    expect(findings[0].dedupeKey).toBe("journey:missing:o1");
    expect(findings[0].severity).toBe("urgent"); // 10 days late
  });

  it("ignores a report still inside its expected window", () => {
    const future = order("o2", { expected_by: "2026-12-10T15:00:00.000Z" });
    expect(findMissingReports([future], NOW)).toEqual([]);
  });

  it("ignores received and reviewed orders", () => {
    const received = order("o3", { status: "result_received", result_received_at: "2026-12-01T15:00:00.000Z" });
    const reviewed = order("o4", { status: "reviewed", reviewed_at: "2026-12-01T15:00:00.000Z" });
    expect(findMissingReports([received, reviewed], NOW)).toEqual([]);
  });

  it("does not treat a referral as a missing report", () => {
    const referral = order("o5", { kind: "referral" });
    expect(findMissingReports([referral], NOW)).toEqual([]);
  });
});

describe("findUnreviewedResults", () => {
  const rules = [routingRule("r1")];

  it("waits two business days before flagging", () => {
    const monday = order("o1", {
      status: "result_received",
      result_received_at: "2026-11-30T15:00:00.000Z", // Monday, 2 business days before Wed
    });
    expect(findUnreviewedResults([monday], NOW, rules)).toHaveLength(1);
  });

  it("does not flag a result received on Friday until Tuesday", () => {
    const friday = order("o2", {
      status: "result_received",
      result_received_at: "2026-11-27T15:00:00.000Z", // Friday
    });
    // Monday 30th → one business day, still inside the window.
    expect(findUnreviewedResults([friday], new Date("2026-11-30T18:00:00.000Z"), rules)).toEqual([]);
    expect(findUnreviewedResults([friday], new Date("2026-12-01T18:00:00.000Z"), rules)).toHaveLength(1);
  });

  it("routes an abnormal flag through the clinician rule", () => {
    const abnormal = order("o3", {
      status: "result_received",
      result_received_at: "2026-11-30T15:00:00.000Z",
      lab_flag: "abnormal",
    });
    const [finding] = findUnreviewedResults([abnormal], NOW, rules);
    expect(finding.severity).toBe("high");
    expect(finding.details.route_to).toBe("ordering_clinician");
  });

  it("defaults to urgent for a critical flag even without a rule", () => {
    const critical = order("o4", {
      status: "result_received",
      result_received_at: "2026-11-30T15:00:00.000Z",
      lab_flag: "critical",
    });
    expect(resultSeverity("critical", [])).toBe("urgent");
    expect(findUnreviewedResults([critical], NOW, [])[0].severity).toBe("urgent");
  });

  it("ignores an inactive rule", () => {
    const inactive = routingRule("r2", { active: false });
    expect(routingFor("abnormal", [inactive])).toBeUndefined();
    expect(resultSeverity("abnormal", [inactive])).toBe("high");
  });
});

describe("findStuckReferrals", () => {
  it("flags a referral sent more than seven days ago with no scheduled status", () => {
    const referral = order("o1", { kind: "referral", ordered_at: "2026-11-20T15:00:00.000Z" });
    const findings = findStuckReferrals([referral], NOW);
    expect(findings).toHaveLength(1);
    expect(findings[0].kind).toBe("referral_stuck");
  });

  it("does not flag a referral that already has a scheduled appointment", () => {
    const referral = order("o2", { kind: "referral", status: "scheduled", ordered_at: "2026-11-01T15:00:00.000Z" });
    expect(findStuckReferrals([referral], NOW)).toEqual([]);
  });
});

describe("findMissedFollowUps", () => {
  it("flags an overdue follow-up with no linked appointment", () => {
    const findings = findMissedFollowUps([followUp("f1")], NOW);
    expect(findings).toHaveLength(1);
    expect(findings[0].kind).toBe("follow_up_missed");
    expect(findings[0].dedupeKey).toBe("journey:followup:f1");
  });

  it("ignores a follow-up due today and one already linked", () => {
    expect(findMissedFollowUps([followUp("f2", { due_on: "2026-12-03" })], NOW)).toEqual([]);
    expect(
      findMissedFollowUps([followUp("f3", { linked_appointment_id: "a9" })], NOW),
    ).toEqual([]);
  });
});
