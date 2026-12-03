import type { Role } from "@/lib/db/types";

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner",
  clinician: "Clinician",
  front_desk: "Front desk",
  billing: "Billing",
};

/** Pages each role may open. Mirrors the left-rail navigation and the RLS policies. */
export const ROLE_PAGES: Record<Role, string[]> = {
  owner: [
    "today",
    "approvals",
    "journeys",
    "patients",
    "appointments",
    "no-shows",
    "revenue",
    "summary",
    "outbox",
    "agents",
    "templates",
    "rules",
    "audit",
    "settings",
  ],
  clinician: [
    "today",
    "approvals",
    "journeys",
    "patients",
    "appointments",
    "no-shows",
    "revenue",
    "summary",
    "outbox",
    "agents",
    "templates",
    "rules",
    "audit",
  ],
  front_desk: [
    "today",
    "approvals",
    "journeys",
    "patients",
    "appointments",
    "no-shows",
    "outbox",
    "agents",
  ],
  billing: ["today", "approvals", "patients", "appointments", "revenue", "summary", "outbox", "agents"],
};
