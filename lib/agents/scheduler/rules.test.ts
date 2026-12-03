import { describe, expect, it } from "vitest";
import { atLocalTime, dateKey, zonedParts } from "@/lib/agents/clock";
import { appointment, schedule } from "@/lib/agents/test-utils";
import {
  capacityGaps,
  dueReminders,
  nextOpenSlots,
  noShowRisk,
  openSlots,
  reminderPlan,
  slotsForDay,
} from "./rules";

const DAY = atLocalTime("2026-12-03", 12 * 60); // Thursday, clinic time
const NOW = atLocalTime("2026-12-03", 7 * 60);

describe("slotsForDay", () => {
  it("builds 20-minute slots between the schedule edges", () => {
    const slots = slotsForDay({ schedule: schedule(), day: DAY, timezone: "America/Chicago" });
    expect(slots).toHaveLength(9);
    expect(slots[0].label).toBe("9:00 AM");
    expect(slots.at(-1)?.label).toBe("11:40 AM");
  });

  it("skips the lunch hour", () => {
    const slots = slotsForDay({
      schedule: schedule({ start_time: "11:00", end_time: "14:00" }),
      day: DAY,
      timezone: "America/Chicago",
    });
    expect(slots.map((slot) => slot.label)).toEqual([
      "11:00 AM",
      "11:20 AM",
      "11:40 AM",
      "1:00 PM",
      "1:20 PM",
      "1:40 PM",
    ]);
  });

  it("returns nothing when the weekday does not match", () => {
    const friday = atLocalTime("2026-12-04", 12 * 60);
    expect(slotsForDay({ schedule: schedule(), day: friday, timezone: "America/Chicago" })).toEqual([]);
  });

  it("places the slot at the correct instant in clinic time across DST", () => {
    const springForward = atLocalTime("2027-03-14", 12 * 60);
    const sunday = schedule({ weekday: 0, start_time: "09:00", end_time: "10:00" });
    const [slot] = slotsForDay({ schedule: sunday, day: springForward, timezone: "America/Chicago" });
    const parts = zonedParts(slot.startsAt, "America/Chicago");
    expect(parts.hour).toBe(9);
    expect(parts.minute).toBe(0);
    expect(dateKey(slot.startsAt, "America/Chicago")).toBe("2027-03-14");
  });
});

describe("openSlots", () => {
  const slots = slotsForDay({ schedule: schedule(), day: DAY, timezone: "America/Chicago" });

  it("removes a booked slot and keeps the rest", () => {
    const booked = appointment("a1", {
      starts_at: atLocalTime("2026-12-03", 9 * 60).toISOString(),
      ends_at: atLocalTime("2026-12-03", 9 * 60 + 20).toISOString(),
    });
    const open = openSlots({ slots, appointments: [booked], clinicianId: "c1", now: NOW, minLeadMinutes: 0 });
    expect(open).toHaveLength(8);
    expect(open.some((slot) => slot.label === "9:00 AM")).toBe(false);
  });

  it("ignores cancelled and no-show visits", () => {
    const start = atLocalTime("2026-12-03", 9 * 60);
    const cancelled = appointment("a1", {
      starts_at: start.toISOString(),
      ends_at: new Date(start.getTime() + 1_200_000).toISOString(),
      status: "cancelled",
    });
    const open = openSlots({ slots, appointments: [cancelled], clinicianId: "c1", now: NOW, minLeadMinutes: 0 });
    expect(open).toHaveLength(9);
  });

  it("enforces the two-hour lead time", () => {
    const open = openSlots({ slots, appointments: [], clinicianId: "c1", now: NOW, minLeadMinutes: 120 });
    expect(open[0].label).toBe("9:00 AM");
    const late = openSlots({
      slots,
      appointments: [],
      clinicianId: "c1",
      now: atLocalTime("2026-12-03", 9 * 60 + 30),
      minLeadMinutes: 120,
    });
    expect(late.find((slot) => slot.label === "9:20 AM")).toBeUndefined();
  });
});

describe("nextOpenSlots", () => {
  it("returns the requested count in chronological order", () => {
    const result = nextOpenSlots({
      schedules: [schedule()],
      appointments: [],
      clinicianIds: ["c1"],
      from: NOW,
      timezone: "America/Chicago",
      count: 3,
      minLeadMinutes: 0,
    });
    expect(result).toHaveLength(3);
    expect(result.map((slot) => slot.label)).toEqual(["9:00 AM", "9:20 AM", "9:40 AM"]);
  });
});

describe("reminders", () => {
  const startsAt = new Date("2026-12-04T20:00:00.000Z");

  it("plans 24h and 2h reminders", () => {
    const plan = reminderPlan(startsAt);
    expect(plan.map((item) => item.kind)).toEqual(["24h", "2h"]);
    expect(plan[0].at.getTime()).toBe(startsAt.getTime() - 86_400_000);
  });

  it("only reports a reminder inside its 30-minute window", () => {
    const due = dueReminders({ startsAt, now: new Date(startsAt.getTime() - 86_400_000 + 60_000) });
    expect(due).toEqual(["24h"]);
    expect(dueReminders({ startsAt, now: NOW })).toEqual([]);
  });
});

describe("noShowRisk", () => {
  it("flags patients with two no-shows and an upcoming visit", () => {
    const rows = [
      appointment("a1", { patient_id: "p1", status: "no_show", starts_at: "2026-10-01T15:00:00.000Z" }),
      appointment("a2", { patient_id: "p1", status: "no_show", starts_at: "2026-11-01T15:00:00.000Z" }),
      appointment("a3", { patient_id: "p1", starts_at: "2026-12-05T15:00:00.000Z" }),
    ];
    const risk = noShowRisk({ appointments: rows, now: NOW });
    expect(risk).toEqual([{ patientId: "p1", noShows: 2, appointmentIds: ["a3"] }]);
  });

  it("does not flag an old no-show outside 90 days", () => {
    const rows = [
      appointment("a1", { patient_id: "p1", status: "no_show", starts_at: "2026-08-01T15:00:00.000Z" }),
      appointment("a2", { patient_id: "p1", status: "no_show", starts_at: "2026-11-01T15:00:00.000Z" }),
      appointment("a3", { patient_id: "p1", starts_at: "2026-12-05T15:00:00.000Z" }),
    ];
    expect(noShowRisk({ appointments: rows, now: NOW })).toEqual([]);
  });
});

describe("capacityGaps", () => {
  it("only reports clinicians above the open-slot threshold", () => {
    const gaps = capacityGaps({
      schedules: [schedule()],
      appointments: [],
      clinicians: [{ id: "c1", name: "Dr. Rao" }],
      tomorrow: DAY,
      timezone: "America/Chicago",
      now: NOW,
      threshold: 5,
    });
    expect(gaps).toEqual([
      { clinicianId: "c1", clinicianName: "Dr. Rao", open: 9, dayKey: "2026-12-03" },
    ]);
  });
});
