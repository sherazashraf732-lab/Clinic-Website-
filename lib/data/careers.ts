import type { CareerOpening } from "@/lib/api/types";

/** TODO(content): replace with live openings from the practice's HR system. */
export const openings: CareerOpening[] = [
  {
    id: "medical-assistant",
    title: "Medical Assistant",
    type: "Full-time · 40 hrs",
    location: "Austin, TX · On site",
    department: "Clinical operations",
    summary:
      "Room patients, take vitals, run in-house labs and keep the visit moving without ever making a patient feel hurried.",
    responsibilities: [
      "Room patients and record vitals, history and medication lists",
      "Perform blood draws, EKGs, strep and flu testing, and specimen handling",
      "Assist with minor procedures and vaccine administration",
      "Manage the provider schedule and same-day additions",
      "Keep exam rooms stocked and the lab log current",
    ],
    requirements: [
      "Current Medical Assistant certification (CMA, RMA or CCMA)",
      "One year of ambulatory experience preferred; new graduates welcome",
      "Comfort with electronic health records",
      "Spanish or Hindi a plus",
      "Commitment to a calm, unhurried patient experience",
    ],
  },
  {
    id: "front-desk-coordinator",
    title: "Patient Access Coordinator",
    type: "Full-time · 40 hrs",
    location: "Austin, TX · On site",
    department: "Front office",
    summary:
      "The first voice patients hear. Own check-in, scheduling, insurance verification and the small kindnesses that set the tone.",
    responsibilities: [
      "Check patients in and verify insurance eligibility",
      "Answer the phone and triage to nursing or scheduling",
      "Maintain the same-day slot board with the clinical team",
      "Process records requests and referrals",
      "Support billing with claim edits and patient questions",
    ],
    requirements: [
      "Two years of medical front-office or scheduling experience",
      "Working knowledge of commercial and Medicare plans",
      "Patience under pressure and excellent written communication",
      "Bilingual English/Spanish strongly preferred",
      "Experience with Athena or a comparable EHR a plus",
    ],
  },
];

export const benefits = [
  "Health, dental and vision from day one",
  "Four weeks PTO plus paid holidays",
  "403(b)-style retirement match",
  "Continuing education stipend",
  "Free care at Northfield for employees and dependents",
  "Predictable weekday schedule, no overnight shifts",
];
