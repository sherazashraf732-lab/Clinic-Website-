import { describe, expect, it } from "vitest";
import {
  dueForNoShow,
  formatSlotList,
  lateCheckIns,
  noShowPatterns,
  offerExpired,
  recentNoShows,
  waitlistCandidates,
} from "./rules";
import { NOW, appointment, waitlistEntry } from "@/lib/agents/test-utils";

const START = new Date("2026-12-03T15:00:00.000Z");
const END = new Date("2026-12-03T15:20:00.000Z");

describe("lateCheckIns", () => {
  it("flags a visit exactly 15 minutes late", () => {
    const rows = [appointment("a1", { starts_at: START.toISOString(), ends_at: END.toISOString() })];
    const now = new Date(START.getTime() + 15 * 60_000);
    expect(lateCheckIns(rows, now)).toHaveLength(1);
  });

  it("does not flag at 14 minutes", () => {
    const rows = [appointment("a1", { starts_at: START.toISOString(), ends_at: END.toISOString() })];
    const now = new Date(START.getTime() + 14 * 60_000);
    expect(lateCheckIns(rows, now)).toEqual([]);
  });

  it("ignores a checked-in patient", () => {
    const rows = [
      appointment("a1", {
        starts_at: START.toISOString(),
        ends_at: END.toISOString(),
        status: "checked_in",
      }),
    ];
    const now = new Date(START.getTime() + 20 * 60_000);
    expect(lateCheckIns(rows, now)).toEqual([]);
  });
});

describe("dueForNoShow", () => {
  it("only flips after the visit end time", () => {
    const rows = [appointment("a1", { starts_at: START.toISOString(), ends_at: END.toISOString() })];
    expect(dueForNoShow(rows, new Date(END.getTime() - 60_000))).toEqual([]);
    expect(dueForNoShow(rows, END)).toHaveLength(1);
  });

  it("never touches a cancelled visit", () => {
    const rows = [
      appointment("a1", { starts_at: START.toISOString(), ends_at: END.toISOString(), status: "cancelled" }),
    ];
    expect(dueForNoShow(rows, new Date(END.getTime() + 3_600_000))).toEqual([]);
  });
});

describe("recentNoShows", () => {
  it("finds only no-shows inside the lookback window", () => {
    const rows = [
      appointment("a1", { status: "no_show", starts_at: "2026-12-03T15:00:00.000Z" }),
      appointment("a2", { status: "no_show", starts_at: "2026-11-01T15:00:00.000Z" }),
      appointment("a3", { status: "completed", starts_at: "2026-12-03T15:00:00.000Z" }),
    ];
    const result = recentNoShows(rows, new Date("2026-12-03T18:00:00.000Z"), 24);
    expect(result.map((row) => row.id)).toEqual(["a1"]);
  });
});

describe("waitlistCandidates", () => {
  const slot = new Date("2026-12-05T20:20:00.000Z");

  it("orders matches by request age", () => {
    const rows = [
      waitlistEntry("w2", { created_at: "2026-12-02T12:00:00.000Z" }),
      waitlistEntry("w1", { created_at: "2026-12-01T12:00:00.000Z" }),
    ];
    const result = waitlistCandidates({
      entries: rows,
      startsAt: slot,
      clinicianId: "c1",
      now: NOW,
    });
    expect(result.map((row) => row.id)).toEqual(["w1", "w2"]);
  });

  it("skips entries outside their window or matched to another clinician", () => {
    const rows = [
      waitlistEntry("w1", { earliest: "2026-12-10T00:00:00.000Z" }),
      waitlistEntry("w2", { clinician_id: "c2" }),
      waitlistEntry("w3", { status: "offered" }),
    ];
    expect(
      waitlistCandidates({ entries: rows, startsAt: slot, clinicianId: "c1", now: NOW }),
    ).toEqual([]);
  });

  it("refuses to offer a slot less than two hours away", () => {
    const soon = new Date(NOW.getTime() + 60 * 60_000);
    const rows = [waitlistEntry("w1", { earliest: "2026-11-01T00:00:00.000Z" })];
    expect(
      waitlistCandidates({ entries: rows, startsAt: soon, clinicianId: "c1", now: NOW }),
    ).toEqual([]);
  });
});

describe("offerExpired", () => {
  it("expires at the hold time", () => {
    const entry = waitlistEntry("w1", {
      status: "offered",
      offer_expires_at: "2026-12-03T12:30:00.000Z",
    });
    expect(offerExpired(entry, new Date("2026-12-03T12:29:00.000Z"))).toBe(false);
    expect(offerExpired(entry, new Date("2026-12-03T12:30:00.000Z"))).toBe(true);
  });
});

describe("noShowPatterns", () => {
  it("computes the overall rate and the weekday breakdown", () => {
    const rows = [
      appointment("a1", { status: "no_show", starts_at: "2026-11-30T15:00:00.000Z" }), // Monday
      appointment("a2", { status: "no_show", starts_at: "2026-11-30T16:00:00.000Z" }),
      appointment("a3", { patient_id: "p2", status: "completed", starts_at: "2026-12-01T15:00:00.000Z" }), // Tuesday
      appointment("a4", { patient_id: "p2", status: "completed", starts_at: "2026-12-01T16:00:00.000Z" }),
    ];
    const patterns = noShowPatterns({ appointments: rows, now: NOW, timezone: "America/Chicago" });
    expect(patterns.overallRate).toBe(50);
    const monday = patterns.byWeekday.find((day) => day.label === "Mon");
    expect(monday).toMatchObject({ missed: 2, total: 2, rate: 100 });
    expect(patterns.repeatPatients).toEqual([{ patientId: "p1", missed: 2 }]);
  });

  it("lists patients with two or more misses", () => {
    const rows = [
      appointment("a1", { patient_id: "p1", status: "no_show", starts_at: "2026-11-30T15:00:00.000Z" }),
      appointment("a2", { patient_id: "p1", status: "no_show", starts_at: "2026-12-01T15:00:00.000Z" }),
    ];
    const patterns = noShowPatterns({ appointments: rows, now: NOW, timezone: "America/Chicago" });
    expect(patterns.repeatPatients).toEqual([{ patientId: "p1", missed: 2 }]);
  });
});

describe("formatSlotList", () => {
  it("numbers slots for a template", () => {
    expect(
      formatSlotList([
        { label: "10:40 AM", dayKey: "2026-12-04" },
        { label: "2:20 PM", dayKey: "2026-12-05" },
      ]),
    ).toBe("1) 10:40 AM 12-04, 2) 2:20 PM 12-05");
  });
});
