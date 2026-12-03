import { clinic } from "../data/clinic";
import { doctors } from "../data/doctors";
import {
  addBusinessDays,
  addDays,
  atLocalTime,
  dateKey,
  minutesBetween,
  parseTime,
  zonedParts,
} from "../agents/clock";
import type {
  AgentKey,
  Agent,
  AgentRun,
  Appointment,
  AppointmentStatus,
  ClinicDb,
  Clinician,
  Consent,
  FollowUp,
  Invoice,
  InvoiceLine,
  Message,
  MessageTemplate,
  Order,
  OrderKind,
  Patient,
  Payment,
  Profile,
  Role,
  RoutingRule,
  Schedule,
  Task,
  Visit,
  WaitlistEntry,
} from "./types";

export const DEMO_CLINIC_ID = "a1000000-0000-4000-8000-000000000001";
export const DEMO_SEED = 20261203;

/* ----------------------------- deterministic ----------------------------- */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  "Aaliyah", "Marcus", "Rosa", "Tyler", "Priya", "Dev", "Margaret", "Carol", "Hector",
  "Jasmine", "Noah", "Lucia", "Walter", "Simone", "Elena", "Andre", "Nia", "Trevor",
  "Grace", "Mateo", "Fatima", "Colin", "Yara", "Samuel", "Ines", "Ruth", "Eli", "Maya",
  "Darnell", "Sofia", "Harold", "Aditi", "Jorge", "Becca", "Owen", "Camila", "Stanley",
  "Leah", "Imran", "Tessa", "Victor", "Naomi", "Hank", "Priscilla", "Diego", "Mona",
  "Greg", "Esther", "Rafael", "Willa", "Amos", "Julia", "Kenji", "Imani", "Roy",
  "Bianca", "Trent", "Amara", "Ruben", "Claire", "Hugo", "Denise", "Miles", "Aisha",
] as const;

const LAST_NAMES = [
  "Bennett", "Cortez", "Nguyen", "Okafor", "Patel", "Hernandez", "Whitfield", "Braun",
  "Delgado", "Osei", "Ramirez", "Klein", "Moreau", "Watts", "Silva", "Ahmad", "Larkin",
  "Sato", "Vargas", "Pryce", "Nolan", "Escobar", "Hollis", "Khan", "Doyle", "Reyes",
  "Mbeki", "Fischer", "Quincy", "Salinas", "Boyd", "Duarte", "Ellis", "Romero",
  "Kowalski", "Chandler", "Ibarra", "Frost", "Mercado", "Pruitt", "Lindqvist", "Bauer",
  "Castro", "Whitaker", "Haddad", "Mack", "Ortiz", "Beaumont", "Sosa", "Yates",
] as const;

const CARRIERS = [
  "Aetna", "Blue Cross Blue Shield of Texas", "Cigna", "UnitedHealthcare", "Humana",
  "Medicare", "Oscar", "Ambetter", "Tricare", "Self-pay",
] as const;

const REASONS = [
  "Annual physical", "Follow-up: blood pressure", "Sick visit: cough", "Diabetes review",
  "Lab review", "Medication check", "Women's health visit", "New patient consultation",
  "Thyroid follow-up", "Vaccination", "Telehealth follow-up", "Minor procedure",
] as const;

const LABS = [
  "Comprehensive metabolic panel", "Lipid panel", "A1c", "TSH", "CBC with differential",
  "Urinalysis", "Vitamin D", "Liver function panel",
] as const;

const IMAGING = ["Chest X-ray, two views", "Right knee X-ray", "Lumbar spine MRI", "Carotid ultrasound"] as const;

const REFERRALS = [
  { facility: "Austin Cardiology Associates", contact: "referrals@example.com", desc: "Cardiology consult — palpitations" },
  { facility: "Lone Star Gastroenterology", contact: "intake@example.com", desc: "GI consult — reflux" },
  { facility: "Central Texas Orthopedics", contact: "scheduling@example.com", desc: "Ortho consult — shoulder pain" },
  { facility: "Hill Country Dermatology", contact: "front@example.com", desc: "Dermatology consult — lesion check" },
] as const;

/* --------------------------------- helpers -------------------------------- */

let seq = 0;
function nextId(): string {
  seq += 1;
  return `b1000000-0000-4000-8000-${String(seq).padStart(12, "0")}`;
}

function base(clinicId = DEMO_CLINIC_ID): { id: string; clinic_id: string; created_at: string; updated_at: string } {
  const now = new Date().toISOString();
  return { id: nextId(), clinic_id: clinicId, created_at: now, updated_at: now };
}

function iso(date: Date): string {
  return date.toISOString();
}

/* ---------------------------------- seed ---------------------------------- */

export interface SeedOptions {
  seed?: number;
  now?: Date;
  clinicId?: string;
}

export function createSeedDb(options: SeedOptions = {}): ClinicDb {
  seq = 0;
  const now = options.now ?? new Date();
  const clinicId = options.clinicId ?? DEMO_CLINIC_ID;
  const rand = mulberry32(options.seed ?? DEMO_SEED);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)];
  const int = (min: number, max: number): number => min + Math.floor(rand() * (max - min + 1));
  const chance = (p: number): boolean => rand() < p;
  const b = () => base(clinicId);

  /* clinic + staff */
  const clinicRow: ClinicDb["clinics"][number] = {
    ...b(),
    name: clinic.name,
    timezone: clinic.timeZone,
    address: `${clinic.address.street}, ${clinic.address.city}, ${clinic.address.state} ${clinic.address.zip}`,
    phone: clinic.phone,
    hours: {
      mon_fri: { open: "07:30", close: "18:00" },
      sat: { open: "08:00", close: "13:00" },
      sun: null,
    },
    settings: {
      overdue_days: { lab: 3, imaging: 7, referral: 21 },
      quiet_hours: { start: 21, end: 8 },
      demo: true,
    },
  };

  const staff: Array<{ name: string; email: string; role: Role; password: string; doctorIndex: number | null }> = [
    { name: "Dr. Anita Rao", email: "owner@northfield.example", role: "owner", password: "demo-owner-2026", doctorIndex: 0 },
    { name: "Dr. Marcus Webb", email: "clinician@northfield.example", role: "clinician", password: "demo-clinician-2026", doctorIndex: 1 },
    { name: "Dana Whitfield", email: "frontdesk@northfield.example", role: "front_desk", password: "demo-frontdesk-2026", doctorIndex: null },
    { name: "Luis Ortega", email: "billing@northfield.example", role: "billing", password: "demo-billing-2026", doctorIndex: null },
  ];

  const profiles: Profile[] = staff.map((person, index) => ({
    ...b(),
    user_id: `c1000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    email: person.email,
    full_name: person.name,
    role: person.role,
    demo_password: person.password,
  }));

  const clinicianColors = ["#1D3A33", "#6F8579", "#C0711C", "#2C5247", "#94550F"];

  const clinicians: Clinician[] = doctors.map((doctor, index) => {
    const profile = staff.find((s) => s.doctorIndex === index);
    const profileRow = profile ? profiles[staff.indexOf(profile)] : null;
    return {
      ...b(),
      profile_id: profileRow?.id ?? null,
      name: doctor.name,
      credentials: doctor.credentials,
      specialty: doctor.specialty,
      color: clinicianColors[index],
      accepts_new: doctor.acceptingNewPatients,
    };
  });

  const schedules: Schedule[] = [];
  clinicians.forEach((row, index) => {
    for (const weekday of [1, 2, 3, 4, 5]) {
      schedules.push({
        ...b(),
        clinician_id: row.id,
        weekday,
        start_time: index === 2 ? "08:00" : "07:30",
        end_time: index === 2 ? "16:20" : "17:00",
        slot_minutes: 20,
      });
    }
    if (index === 4) {
      schedules.push({
        ...b(),
        clinician_id: row.id,
        weekday: 6,
        start_time: "08:00",
        end_time: "12:40",
        slot_minutes: 20,
      });
    }
  });

  /* patients */
  const patients: Patient[] = [];
  for (let i = 0; i < 300; i += 1) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const birthYear = int(1938, 2012);
    const birthMonth = int(1, 12);
    const birthDay = int(1, 28);
    patients.push({
      ...b(),
      first_name: first,
      last_name: last,
      dob: `${birthYear}-${String(birthMonth).padStart(2, "0")}-${String(birthDay).padStart(2, "0")}`,
      phone: `(512) 555-${String(100 + i).padStart(4, "0")}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
      preferred_language: chance(0.25) ? "es" : "en",
      insurance_carrier: pick(CARRIERS),
      member_id_last4: String(int(1000, 9999)),
      is_demo: true,
    });
  }

  /* consents: 85% SMS, 92% email, a few revoked */
  const consents: Consent[] = [];
  patients.forEach((patient) => {
    if (chance(0.85)) {
      const revoked = chance(0.03);
      consents.push({
        ...b(),
        patient_id: patient.id,
        type: "sms",
        granted_at: iso(addDays(now, -int(30, 700))),
        revoked_at: revoked ? iso(addDays(now, -int(1, 20))) : null,
        source: "intake form",
        document_ref: "intake-2026",
      });
    }
    if (chance(0.92)) {
      consents.push({
        ...b(),
        patient_id: patient.id,
        type: "email",
        granted_at: iso(addDays(now, -int(30, 700))),
        revoked_at: null,
        source: "intake form",
        document_ref: "intake-2026",
      });
    }
    if (chance(0.35)) {
      consents.push({
        ...b(),
        patient_id: patient.id,
        type: "treatment_form",
        granted_at: iso(addDays(now, -int(5, 300))),
        revoked_at: null,
        source: "portal",
        document_ref: "portal-consent",
      });
    }
  });

  const hasConsent = (patientId: string, type: "sms" | "email"): boolean =>
    consents.some((c) => c.patient_id === patientId && c.type === type && !c.revoked_at);

  /* appointments: 90 days back, 14 ahead */
  const appointments: Appointment[] = [];
  const visits: Visit[] = [];
  const emLevels = ["99213", "99214"];

  const startDate = addDays(now, -90);
  for (let dayOffset = 0; dayOffset <= 104; dayOffset += 1) {
    const day = addDays(startDate, dayOffset);
    const weekday = zonedParts(day).weekday;
    if (weekday === 0) continue;

    clinicians.forEach((clinician) => {
      const schedule = schedules.find((s) => s.clinician_id === clinician.id && s.weekday === weekday);
      if (!schedule) return;
      const openMinutes = parseTime(schedule.start_time);
      const closeMinutes = parseTime(schedule.end_time);
      const slotCount = Math.floor((closeMinutes - openMinutes) / schedule.slot_minutes);
      const booked = 5 + Math.floor(rand() * 5);
      const usedSlots = new Set<number>();
      for (let k = 0; k < booked; k += 1) {
        let slot = Math.floor(rand() * slotCount);
        let guard = 0;
        while (usedSlots.has(slot) && guard < 40) {
          slot = (slot + 1) % slotCount;
          guard += 1;
        }
        usedSlots.add(slot);
        const startMinutes = openMinutes + slot * schedule.slot_minutes;
        const startsAt = atLocalTime(dateKey(day), startMinutes);
        const endsAt = new Date(startsAt.getTime() + 20 * 60_000);
        const patient = patients[int(0, patients.length - 1)];
        const isFuture = startsAt > now;
        const isPast = endsAt < now;

        let status: AppointmentStatus;
        if (isPast) {
          const mondayMorning = weekday === 1 && zonedParts(startsAt).hour < 11;
          const noShowRate = mondayMorning ? 0.17 : 0.09;
          if (rand() < 0.012) status = "cancelled";
          else if (rand() < noShowRate) status = "no_show";
          else status = "completed";
        } else if (isFuture) {
          status = rand() < 0.7 ? "confirmed" : "scheduled";
        } else {
          status = startsAt <= now ? "checked_in" : "confirmed";
        }

        const appointment: Appointment = {
          ...b(),
          patient_id: patient.id,
          clinician_id: clinician.id,
          starts_at: iso(startsAt),
          ends_at: iso(endsAt),
          type: chance(0.15) ? "Telehealth" : chance(0.2) ? "New patient" : "Follow-up",
          reason: pick(REASONS),
          status,
          source: chance(0.55) ? "web" : chance(0.7) ? "phone" : "agent",
          reference: `NF-${String(2026000 + appointments.length)}`,
        };
        appointments.push(appointment);

        if (status === "completed") {
          visits.push({
            ...b(),
            appointment_id: appointment.id,
            completed_at: iso(endsAt),
            duration_minutes: appointment.type === "New patient" ? 40 : 20,
            visit_type: appointment.type,
            em_level: appointment.type === "New patient" ? "99204" : pick(emLevels),
          });
        }
      }
    });
  }

  /* orders: normal plus planted journey problems */
  const orders: Order[] = [];
  const completedVisits = visits
    .map((v) => ({ visit: v, appointment: appointments.find((a) => a.id === v.appointment_id) }))
    .filter((row): row is { visit: Visit; appointment: Appointment } => Boolean(row.appointment))
    .sort((x, y) => x.visit.completed_at.localeCompare(y.visit.completed_at));

  const recentVisits = completedVisits.slice(-40);
  recentVisits.forEach(({ visit, appointment }, index) => {
    if (index % 3 !== 0) return;
    const kind: OrderKind = index % 9 === 0 ? "imaging" : "lab";
    const orderedAt = new Date(visit.completed_at);
    const expectedBy = addDays(orderedAt, kind === "lab" ? 3 : 7);
    const hasResult = index % 2 === 0;
    const reviewed = hasResult && index % 4 === 0;
    orders.push({
      ...b(),
      patient_id: appointment.patient_id,
      visit_id: visit.id,
      ordering_clinician_id: appointment.clinician_id,
      kind,
      description: kind === "lab" ? pick(LABS) : pick(IMAGING),
      receiving_facility: kind === "lab" ? "Northfield on-site lab" : "Austin Imaging Center",
      receiving_contact: "results@example.com",
      ordered_at: iso(orderedAt),
      expected_by: iso(expectedBy),
      status: reviewed ? "reviewed" : hasResult ? "result_received" : "sent",
      result_received_at: hasResult ? iso(addDays(orderedAt, kind === "lab" ? 2 : 5)) : null,
      reviewed_at: reviewed ? iso(addDays(orderedAt, kind === "lab" ? 3 : 6)) : null,
      lab_flag: hasResult ? (index % 10 === 0 ? "abnormal" : "normal") : null,
    });
  });

  const problemPatients = patients.slice(0, 200);
  const pickVisitFor = (index: number) => recentVisits[(index * 5) % recentVisits.length];

  // 9 overdue labs (sent, past expected_by, no result)
  for (let i = 0; i < 9; i += 1) {
    const { visit, appointment } = pickVisitFor(i + 1);
    const orderedAt = addDays(now, -(5 + i));
    orders.push({
      ...b(),
      patient_id: problemPatients[i * 3].id,
      visit_id: visit.id,
      ordering_clinician_id: appointment.clinician_id,
      kind: "lab",
      description: LABS[i % LABS.length],
      receiving_facility: "Northfield on-site lab",
      receiving_contact: "results@example.com",
      ordered_at: iso(orderedAt),
      expected_by: iso(addDays(orderedAt, 3)),
      status: "sent",
      result_received_at: null,
      reviewed_at: null,
      lab_flag: null,
    });
  }

  // 3 overdue imaging
  for (let i = 0; i < 3; i += 1) {
    const { visit, appointment } = pickVisitFor(i + 20);
    const orderedAt = addDays(now, -(10 + i * 3));
    orders.push({
      ...b(),
      patient_id: problemPatients[40 + i * 2].id,
      visit_id: visit.id,
      ordering_clinician_id: appointment.clinician_id,
      kind: "imaging",
      description: IMAGING[i % IMAGING.length],
      receiving_facility: "Austin Imaging Center",
      receiving_contact: "scheduling@example.com",
      ordered_at: iso(orderedAt),
      expected_by: iso(addDays(orderedAt, 7)),
      status: "sent",
      result_received_at: null,
      reviewed_at: null,
      lab_flag: null,
    });
  }

  // 4 stuck referrals (sent 9–17 days ago)
  for (let i = 0; i < 4; i += 1) {
    const referral = REFERRALS[i];
    const { visit, appointment } = pickVisitFor(i + 30);
    const orderedAt = addDays(now, -(9 + i * 2));
    orders.push({
      ...b(),
      patient_id: problemPatients[70 + i * 3].id,
      visit_id: visit.id,
      ordering_clinician_id: appointment.clinician_id,
      kind: "referral",
      description: referral.desc,
      receiving_facility: referral.facility,
      receiving_contact: referral.contact,
      ordered_at: iso(orderedAt),
      expected_by: iso(addDays(orderedAt, 21)),
      status: "sent",
      result_received_at: null,
      reviewed_at: null,
      lab_flag: null,
    });
  }

  // 5 results not reviewed: 2 abnormal, 1 critical
  for (let i = 0; i < 5; i += 1) {
    const { visit, appointment } = pickVisitFor(i + 40);
    const orderedAt = addDays(now, -(6 + i));
    const received = addBusinessDays(now, -3);
    orders.push({
      ...b(),
      patient_id: problemPatients[100 + i * 2].id,
      visit_id: visit.id,
      ordering_clinician_id: appointment.clinician_id,
      kind: "lab",
      description: LABS[(i + 3) % LABS.length],
      receiving_facility: "Northfield on-site lab",
      receiving_contact: "results@example.com",
      ordered_at: iso(orderedAt),
      expected_by: iso(addDays(orderedAt, 3)),
      status: "result_received",
      result_received_at: iso(received),
      reviewed_at: null,
      lab_flag: i < 2 ? "abnormal" : i === 2 ? "critical" : "normal",
    });
  }

  /* follow-ups: normal plus 12 missed */
  const followUps: FollowUp[] = [];
  for (let i = 0; i < 30; i += 1) {
    const { visit, appointment } = pickVisitFor(i + 60);
    followUps.push({
      ...b(),
      patient_id: appointment.patient_id,
      visit_id: visit.id,
      due_on: iso(addDays(now, int(2, 21))),
      reason: pick(["Repeat blood pressure check", "Lab recheck in 4 weeks", "Weight follow-up", "Medication review"]),
      status: "open",
      linked_appointment_id: null,
    });
  }
  for (let i = 0; i < 12; i += 1) {
    const { visit, appointment } = pickVisitFor(i + 80);
    followUps.push({
      ...b(),
      patient_id: problemPatients[130 + i * 2].id,
      visit_id: visit.id,
      due_on: iso(addDays(now, -(3 + i * 2))),
      reason: pick(["Repeat blood pressure check", "Lab recheck in 4 weeks", "Medication review"]),
      status: "open",
      linked_appointment_id: null,
    });
  }

  /* invoices */
  const invoices: Invoice[] = [];
  const invoiceLines: InvoiceLine[] = [];
  const payments: Payment[] = [];

  const billable = completedVisits.filter(({ visit }) => {
    return new Date(visit.completed_at) >= addDays(now, -35);
  });

  const noInvoiceVisits = billable.slice(-6);
  // All six are extended new-patient visits so the planted leakage is stable
  // (6 × $312 = $1,872) and the demo total lands at about $4,800.
  noInvoiceVisits.forEach(({ visit }, index) => {
    visit.em_level = "99204";
    visit.visit_type = "New patient";
    // Keep the planted leak inside the current month so the revenue page and
    // the owner summary show the same number.
    visit.completed_at = iso(addDays(now, -(1 + (index % 2))));
  });
  const noInvoiceIds = new Set(noInvoiceVisits.map((v) => v.visit.id));

  const invoiceForVisit = new Map<string, Invoice>();
  billable.forEach(({ visit, appointment }) => {
    if (noInvoiceIds.has(visit.id)) return;
    const issued = new Date(visit.completed_at);
    const total = visit.em_level === "99204" ? 31200 : visit.em_level === "99215" ? 36200 : 16500;
    const paid = chance(0.72);
    const invoice: Invoice = {
      ...b(),
      visit_id: visit.id,
      patient_id: appointment.patient_id,
      status: paid ? "paid" : "open",
      total_cents: total,
      balance_cents: paid ? 0 : total,
      issued_at: iso(issued),
      due_at: iso(addDays(issued, 30)),
    };
    invoices.push(invoice);
    invoiceForVisit.set(visit.id, invoice);
    invoiceLines.push({
      ...b(),
      invoice_id: invoice.id,
      cpt_code: visit.em_level,
      icd10_codes: ["Z00.00"],
      units: 1,
      amount_cents: total,
      description: `${visit.visit_type} visit`,
    });
    if (paid) {
      payments.push({
        ...b(),
        invoice_id: invoice.id,
        amount_cents: total,
        paid_at: iso(addDays(issued, int(2, 25))),
        method: pick(["Insurance", "Card", "Check"]),
      });
    }
  });

  // 8 lines with a missing code
  const codeLeakInvoices = invoices.filter((inv) => invoiceForVisit.has(inv.visit_id)).slice(10, 18);
  codeLeakInvoices.forEach((invoice, index) => {
    const visitRow = billable.find((row) => row.visit.id === invoice.visit_id)?.visit;
    if (visitRow) {
      visitRow.completed_at = iso(addDays(now, -(2 + index)));
      invoice.issued_at = visitRow.completed_at;
      invoice.due_at = iso(addDays(new Date(visitRow.completed_at), 30));
    }
    invoice.total_cents += 19600;
    invoice.balance_cents = invoice.status === "paid" ? 0 : invoice.balance_cents + 19600;
    invoiceLines.push({
      ...b(),
      invoice_id: invoice.id,
      cpt_code: index % 2 === 0 ? null : "99213",
      icd10_codes: index % 2 === 0 ? ["Z00.00"] : [],
      units: 1,
      amount_cents: 19600,
      description: index % 2 === 0 ? "Extended services — coding incomplete" : "Procedure — diagnosis missing",
    });
  });

  // 3 duplicate lines
  invoices.slice(30, 33).forEach((invoice, index) => {
    const original = invoiceLines.find((line) => line.invoice_id === invoice.id);
    if (!original) return;
    const visitRow = billable.find((row) => row.visit.id === invoice.visit_id)?.visit;
    if (visitRow) {
      visitRow.completed_at = iso(addDays(now, -(10 + index)));
      invoice.issued_at = visitRow.completed_at;
      invoice.due_at = iso(addDays(new Date(visitRow.completed_at), 30));
    }
    // Two identical procedure lines: the second is the duplicate.
    invoice.total_cents += 42400;
    invoice.balance_cents = invoice.status === "paid" ? 0 : invoice.balance_cents + 42400;
    for (let copy = 0; copy < 2; copy += 1) {
      invoiceLines.push({
        ...b(),
        invoice_id: invoice.id,
        cpt_code: original.cpt_code,
        icd10_codes: original.icd10_codes,
        units: 1,
        amount_cents: 21200,
        description: `Extended procedure add-on${copy === 1 ? " (possible duplicate)" : ""}`,
      });
    }
  });

  // 2 duration mismatches: 9-minute visit billed as 99215
  const shortVisits = billable.filter(({ visit }) => visit.duration_minutes === 20).slice(0, 2);
  shortVisits.forEach(({ visit }, index) => {
    visit.duration_minutes = 9;
    visit.em_level = "99215";
    visit.completed_at = iso(addDays(now, -(2 + index)));
    const invoice = invoiceForVisit.get(visit.id);
    if (!invoice) return;
    const line = invoiceLines.find((l) => l.invoice_id === invoice.id);
    if (line) {
      line.cpt_code = "99215";
      line.amount_cents = 36200;
      line.description = `Follow-up visit — billed ${index === 0 ? "99215" : "99215"}`;
      invoice.total_cents = 36200;
      invoice.balance_cents = invoice.status === "paid" ? 0 : 36200;
    }
  });

  // aging tail: move some open invoices into 30/60/90+ buckets
  invoices
    .filter((inv) => inv.status === "open")
    .slice(0, 9)
    .forEach((invoice, index) => {
      const age = [35, 42, 61, 70, 95, 110, 33, 66, 88][index];
      invoice.issued_at = iso(addDays(now, -age));
      invoice.due_at = iso(addDays(now, -age + 30));
    });

  /* waitlist */
  const waitlist: WaitlistEntry[] = [];
  for (let i = 0; i < 6; i += 1) {
    waitlist.push({
      ...b(),
      patient_id: patients[200 + i * 3].id,
      clinician_id: i % 2 === 0 ? clinicians[i % clinicians.length].id : null,
      earliest: iso(addDays(now, 1)),
      latest: iso(addDays(now, 10 + i)),
      notes: pick(["Prefers mornings", "Needs Spanish interpreter", "Works until 4 PM", "Can come same day"]),
      status: "waiting",
      offered_appointment_id: null,
      offer_expires_at: null,
    });
  }

  /* templates */
  const templateRows: Array<Omit<MessageTemplate, keyof ReturnType<typeof base>>> = [
    {
      key: "appointment_confirmation",
      channel: "sms",
      language: "en",
      subject: null,
      body: "Northfield Family Medicine: your visit on {{date}} at {{time}} with {{clinician}} is confirmed. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -60)),
    },
    {
      key: "appointment_confirmation_es",
      channel: "sms",
      language: "es",
      subject: null,
      body: "Northfield Family Medicine: su cita el {{date}} a las {{time}} con {{clinician}} está confirmada. Responda STOP para cancelar mensajes.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -60)),
    },
    {
      key: "appointment_reminder_24h",
      channel: "sms",
      language: "en",
      subject: null,
      body: "Reminder: {{clinician}} at Northfield tomorrow at {{time}}. Reply C to confirm or call (512) 555-0142. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -60)),
    },
    {
      key: "appointment_reminder_2h",
      channel: "sms",
      language: "en",
      subject: null,
      body: "Your Northfield visit is in 2 hours at {{time}}. Bring your insurance card and medication list. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -60)),
    },
    {
      key: "reschedule_offer",
      channel: "sms",
      language: "en",
      subject: null,
      body: "We missed you today. Would another time work? Open slots: {{slots}}. Reply with a number or call (512) 555-0142. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -40)),
    },
    {
      key: "waitlist_offer",
      channel: "sms",
      language: "en",
      subject: null,
      body: "A slot opened with {{clinician}} on {{date}} at {{time}}. Reply YES within 30 minutes to take it. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -40)),
    },
    {
      key: "followup_reminder",
      channel: "sms",
      language: "en",
      subject: null,
      body: "Northfield Family Medicine: {{clinician}} asked to see you again for {{reason}}. Call (512) 555-0142 to schedule. Reply STOP to opt out.",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -40)),
    },
    {
      key: "referral_status_request",
      channel: "email",
      language: "en",
      subject: "Status request — referral for {{patient_reference}}",
      body: "Hello,\n\nWe sent a referral for {{patient_reference}} on {{sent_date}} ({{description}}) and have not received a scheduled appointment. Could you confirm receipt and the earliest available time?\n\nThank you,\nNorthfield Family Medicine\n(512) 555-0142",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -30)),
    },
    {
      key: "owner_daily_summary",
      channel: "email",
      language: "en",
      subject: "Northfield daily summary — {{date}}",
      body: "{{narrative}}",
      approved_by: profiles[0].id,
      approved_at: iso(addDays(now, -30)),
    },
  ];

  const templates: MessageTemplate[] = templateRows.map((row) => ({ ...b(), ...row }));

  /* routing rules */
  const routingRules: RoutingRule[] = [
    {
      ...b(),
      created_by: profiles[0].id,
      name: "Abnormal result → ordering clinician (High)",
      condition: { lab_flag: "abnormal" },
      action: { route_to: "ordering_clinician", priority: "high" },
      active: true,
    },
    {
      ...b(),
      created_by: profiles[0].id,
      name: "Critical result → ordering clinician (Urgent) + front desk call",
      condition: { lab_flag: "critical" },
      action: { route_to: "ordering_clinician", priority: "urgent" },
      active: true,
    },
  ];

  /* a couple of seeded outbound messages so the outbox is not empty */
  const seededMessages: Message[] = [];
  for (let i = 0; i < 3; i += 1) {
    const patient = patients[210 + i];
    if (!hasConsent(patient.id, "sms")) continue;
    seededMessages.push({
      ...b(),
      patient_id: patient.id,
      to: patient.phone,
      channel: "sms",
      direction: "out",
      body: "Reminder: your Northfield visit is tomorrow at 9:20 AM. Reply C to confirm. Reply STOP to opt out.",
      status: "delivered",
      block_reason: null,
      template_key: "appointment_reminder_24h",
      agent_run_id: null,
      approval_id: null,
      scheduled_for: null,
    });
  }

  /* tasks: a couple of baseline front-desk items */
  const tasks: Task[] = [
    {
      ...b(),
      assigned_role: "front_desk",
      assigned_profile_id: profiles[2].id,
      title: "Confirm tomorrow's new-patient visits",
      detail: "Three new patients tomorrow need insurance verified before check-in.",
      priority: "normal",
      due_at: iso(addDays(now, 1)),
      status: "open",
      source_finding_id: null,
    },
  ];

  /* agents + a completed baseline run so the dashboard is never empty */
  const agentDefs: Array<{ key: AgentKey; name: string; cron: string }> = [
    { key: "scheduler", name: "Smart Scheduler", cron: "0 */2 * * *" },
    { key: "journey", name: "Patient Journey Detective", cron: "0 * * * *" },
    { key: "noshow", name: "No-Show Recovery", cron: "*/15 * * * *" },
    { key: "revenue", name: "Revenue Leak Detective", cron: "0 6 * * *" },
    { key: "summary", name: "Owner Daily Summary", cron: "0 7 * * *" },
  ];

  const agents: Agent[] = agentDefs.map((def) => ({
    ...b(),
    key: def.key,
    name: def.name,
    enabled: true,
    schedule_cron: def.cron,
    settings: {},
  }));

  const runs: AgentRun[] = [];
  const findings: ClinicDb["agent_findings"] = [];
  const approvals: ClinicDb["approvals"] = [];

  return {
    clinics: [clinicRow],
    profiles,
    clinicians,
    schedules,
    patients,
    appointments,
    waitlist_entries: waitlist,
    visits,
    orders,
    follow_ups: followUps,
    invoices,
    invoice_lines: invoiceLines,
    payments,
    consents,
    message_templates: templates,
    messages: seededMessages,
    routing_rules: routingRules,
    tasks,
    agents,
    agent_runs: runs,
    agent_findings: findings,
    approvals,
    daily_summaries: [],
    audit_log: [
      {
        ...b(),
        actor_type: "system",
        actor_id: "seed",
        action: "demo.seeded",
        entity_type: "clinic",
        entity_id: clinicId,
        before: null,
        after: { patients: patients.length, appointments: appointments.length },
        at: iso(now),
      },
    ],
    demo_state: [
      {
        clinic_id: clinicId,
        offset_ms: 0,
        seeded_at: iso(now),
        seed: options.seed ?? DEMO_SEED,
      },
    ],
  };
}

/** Small helper used by the store to know how long ago the demo was seeded. */
export function seedAgeMinutes(db: ClinicDb, now = new Date()): number {
  const seeded = db.demo_state[0]?.seeded_at;
  if (!seeded) return 0;
  return minutesBetween(new Date(seeded), now);
}
