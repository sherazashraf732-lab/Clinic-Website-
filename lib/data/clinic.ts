/**
 * Central clinic record. Edit this file to rebrand the site.
 * All content is fictional demo content — 555 numbers are reserved for fiction.
 */

export interface DaySchedule {
  open: number;
  close: number;
}

export const clinic = {
  name: "Northfield Family Medicine",
  shortName: "Northfield",
  tagline: "Medicine that keeps pace with you.",
  founded: 2008,
  specialty: "Family & Internal Medicine",
  timeZone: "America/Chicago",
  address: {
    street: "4410 N Lamar Blvd, Suite 200",
    city: "Austin",
    state: "TX",
    zip: "78756",
  },
  phone: "(512) 555-0142",
  fax: "(512) 555-0143",
  textLine: "(512) 555-0144",
  nurseLine: "(512) 555-0145",
  email: "care@northfieldfamilymed.example",
  hours: {
    mon_fri: "7:30 AM – 6:00 PM",
    sat: "8:00 AM – 1:00 PM",
    sun: "Closed",
  },
  /** Minutes after midnight, index 0 = Sunday. */
  schedule: {
    0: null,
    1: { open: 450, close: 1080 },
    2: { open: 450, close: 1080 },
    3: { open: 450, close: 1080 },
    4: { open: 450, close: 1080 },
    5: { open: 450, close: 1080 },
    6: { open: 480, close: 780 },
  } as Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DaySchedule | null>,
  hoursLabel: [
    "Sunday · closed",
    "Weekday hours · 7:30 AM – 6:00 PM",
    "Weekday hours · 7:30 AM – 6:00 PM",
    "Weekday hours · 7:30 AM – 6:00 PM",
    "Weekday hours · 7:30 AM – 6:00 PM",
    "Weekday hours · 7:30 AM – 6:00 PM",
    "Saturday hours · 8:00 AM – 1:00 PM",
  ],
  afterHours: "Nurse line 24/7 at (512) 555-0145. For emergencies call 911.",
  parking: "Free garage parking, level 2. Accessible entrance on the north side.",
  languages: ["English", "Spanish", "Hindi"],
  rating: { value: 4.9, count: 2140 },
  socials: {
    facebook: "#",
    instagram: "#",
    google: "#",
  },
  selfPayStartingAt: 45,
  newPatientVisitMinutes: 40,
  establishedVisitMinutes: 20,
  portalUrl: "https://portal.northfieldfamilymed.example",
  billPayUrl: "https://billing.northfieldfamilymed.example",
};

export interface Announcement {
  id: string;
  label: string;
  message: string;
  href: string;
  cta: string;
}

export const announcement: Announcement = {
  id: "flu-2026",
  label: "Walk-in clinic",
  message:
    "Flu shots are available now — walk in Monday to Saturday, no appointment needed.",
  href: "/services/vaccinations-travel-medicine",
  cta: "Vaccine details",
};

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  detail: string;
}

export const stats: Stat[] = [
  {
    value: 18,
    suffix: "",
    label: "Years in North Austin",
    detail: "Same corner of Lamar since 2008",
  },
  {
    value: 40,
    suffix: "+",
    label: "Insurance plans accepted",
    detail: "Commercial, Medicare and marketplace",
  },
  {
    value: 92,
    suffix: "%",
    label: "Seen within 15 minutes",
    detail: "Measured across the last four quarters",
  },
  {
    value: 48,
    suffix: "h",
    label: "Typical lab turnaround",
    detail: "Results posted to your patient portal",
  },
];

export interface VisitStep {
  number: string;
  title: string;
  body: string;
  meta: string;
}

export const visitSteps: VisitStep[] = [
  {
    number: "01",
    title: "Book in about a minute",
    body: "Pick a reason, a clinician and a time. New patients can book without calling first, and we hold real slots — not a callback list.",
    meta: "Online · 24/7",
  },
  {
    number: "02",
    title: "Seen within 15 minutes",
    body: "Check in from your phone when you arrive. Most patients are roomed before they finish the intake questions.",
    meta: "Average lobby wait · 9 min",
  },
  {
    number: "03",
    title: "Labs in your portal",
    body: "On-site draw station means one trip. Results, notes and any imaging are posted to your portal within about 48 hours.",
    meta: "On-site lab · X-ray · EKG",
  },
  {
    number: "04",
    title: "A call from your care team",
    body: "If something needs a plan, your clinician calls. Not a form letter, not a portal notification — a conversation.",
    meta: "Within one business day",
  },
];

export const differentiators = [
  {
    title: "One clinic, one record",
    body: "Your labs, imaging, notes and prescriptions live in one chart — no faxing between offices.",
  },
  {
    title: "Same-day, not next-week",
    body: "We keep urgent slots open every weekday for established and new patients alike.",
  },
  {
    title: "Time to be heard",
    body: "Forty minutes for a first visit. Twenty for a follow-up. The schedule is built around the conversation.",
  },
  {
    title: "Neighborhood scale",
    body: "Five clinicians, one front desk, and a nurse line answered by someone who knows your name.",
  },
];

export const values = [
  {
    title: "Continuity over convenience",
    body: "You should not have to re-tell your story every visit. We keep the same care team on your chart for as long as you want them.",
  },
  {
    title: "Plain language, always",
    body: "No diagnosis is explained in code. If a plan does not make sense to you, it is not finished.",
  },
  {
    title: "Care that fits a life",
    body: "Early mornings, Saturday hours, video visits and a text line. Medicine should bend around work and family, not the other way around.",
  },
  {
    title: "Steady, not rushed",
    body: "We measure lobby time, follow-up calls and lab turnaround because those are the parts of care patients actually feel.",
  },
];

export const aboutTimeline = [
  {
    year: "2008",
    title: "A two-room practice on Lamar",
    body: "Dr. Anita Rao opens Northfield with one exam room, a shared lab draw station and a promise to keep first visits at forty minutes.",
  },
  {
    year: "2012",
    title: "On-site lab and X-ray",
    body: "The clinic adds in-house blood work, EKG and X-ray so patients stop making a second trip across town.",
  },
  {
    year: "2016",
    title: "The nurse line",
    body: "A 24/7 line staffed by Northfield nurses launches after hours — still answered by a human, still free.",
  },
  {
    year: "2020",
    title: "Video visits, kept for good",
    body: "Telehealth begins as a necessity and stays as a permanent option for follow-ups, refills and results reviews.",
  },
  {
    year: "2023",
    title: "Five clinicians, same front desk",
    body: "The practice grows to five clinicians across family medicine, internal medicine, women's health and cardiometabolic care.",
  },
  {
    year: "Today",
    title: "18 years in North Austin",
    body: "More than 12,000 patients, a 4.9 average rating, and the same forty-minute first visit.",
  },
];

export const community = [
  {
    title: "Saturday school physicals",
    body: "Every August we run free sports and school physicals for students at three Austin ISD campuses.",
  },
  {
    title: "Community fridge partnership",
    body: "Our team stocks and staffs a neighborhood fridge two blocks from the clinic, with produce from the Mueller farmers market.",
  },
  {
    title: "Spanish-language health nights",
    body: "Quarterly evening sessions on diabetes, blood pressure and insurance navigation, led by Dr. Ortiz.",
  },
];

export const teamPhotoNote =
  "Our team photographed in the north hallway, where the original 2008 exam room door now hangs.";
