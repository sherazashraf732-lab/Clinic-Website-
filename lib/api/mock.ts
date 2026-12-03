import { clinic } from "@/lib/data/clinic";
import { doctors } from "@/lib/data/doctors";
import { faqs } from "@/lib/data/faqs";
import { insurancePlans } from "@/lib/data/insurance";
import { posts } from "@/lib/data/posts";
import { services } from "@/lib/data/services";
import { getClinicStatus, isoDateInClinicTz, minutesToLabel, pad2 } from "@/lib/utils";
import { ApiError, type ClinicApi } from "./client";
import type {
  Appointment,
  AppointmentInput,
  ApplicationInput,
  ContactInput,
  DemoRequestInput,
  Doctor,
  DoctorFilters,
  Faq,
  InsuranceCheckResult,
  NewsletterResult,
  Post,
  RecordsRequestInput,
  RefillRequestInput,
  Service,
  ServiceCategory,
  TimeSlot,
} from "./types";

/**
 * In-memory + localStorage mock of the clinic API.
 *
 * PRIVACY: dates of birth, insurance member IDs and free-text clinical notes are
 * kept in memory only and never written to localStorage. A real backend must use
 * HIPAA-compliant, encrypted storage with an audit trail.
 */

const KEYS = {
  appointments: "northfield:appointments:v1",
  newsletter: "northfield:newsletter:v1",
  contact: "northfield:contact:v1",
  applications: "northfield:applications:v1",
  demoRequests: "northfield:demo-requests:v1",
};

type Store = Record<string, unknown>;
const memoryStore: Store = {};

function readStore<T>(key: string, fallback: T): T {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
      return fallback;
    } catch {
      return fallback;
    }
  }
  return (memoryStore[key] as T | undefined) ?? fallback;
}

function writeStore<T>(key: string, value: T) {
  memoryStore[key] = value;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked — the mock still works in memory */
    }
  }
}

function writeMemory<T>(key: string, value: T) {
  memoryStore[key] = value;
}

function sleep(min = 400, max = 900) {
  const ms = Math.round(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeFail(rate = 0.05) {
  if (Math.random() < rate) {
    throw new ApiError(
      "We could not reach the clinic system just now. Your information was not sent — please try again.",
      503,
    );
  }
}

function reference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let index = 0; index < 6; index += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `NF-${suffix}`;
}

function seededRandom(seed: string) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    hash ^= hash >>> 16;
    return (hash >>> 0) / 4294967296;
  };
}

function confirmedAppointments(): Appointment[] {
  return readStore<Appointment[]>(KEYS.appointments, []);
}

/* ------------------------------ Availability ------------------------ */

function buildSlots(doctorId: string, date: string): TimeSlot[] {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return [];
  const weekday = parsed.getDay();
  if (weekday === 0) return [];

  const random = seededRandom(`${doctorId}:${date}`);
  const start = weekday === 6 ? 480 : 480;
  const end = weekday === 6 ? 760 : 1020;

  const bookedTimes = new Set(
    confirmedAppointments()
      .filter(
        (appointment) =>
          appointment.status === "confirmed" &&
          appointment.date === date &&
          (appointment.doctorId === doctorId || doctorId === "any"),
      )
      .map((appointment) => appointment.time),
  );

  const now = new Date();
  const today = isoDateInClinicTz(now);
  const nowMinutes = getClinicStatus(now).minutes;

  const slots: TimeSlot[] = [];
  for (let minutes = start; minutes <= end; minutes += 20) {
    if (minutes >= 720 && minutes < 780) continue; // provider lunch
    const time = `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
    const inPast = date === today && minutes < nowMinutes + 90;
    const available = !inPast && !bookedTimes.has(time) && random() > 0.38;
    slots.push({
      id: `${doctorId}-${date}-${time.replace(":", "")}`,
      doctorId,
      date,
      time,
      label: minutesToLabel(minutes),
      available,
    });
  }
  return slots;
}

function pickDoctorName(doctorId: string) {
  if (doctorId === "any") return "First available clinician";
  const doctor = doctors.find((item) => item.slug === doctorId);
  return doctor ? doctor.name : "Northfield clinician";
}

/* ------------------------------- The mock --------------------------- */

export const mockApi: ClinicApi = {
  async getAvailability(doctorId, date) {
    await sleep(320, 720);
    return buildSlots(doctorId, date);
  },

  async createAppointment(input: AppointmentInput) {
    await sleep();
    maybeFail(0.04);

    const slots = buildSlots(input.doctorId, input.date);
    const slot = slots.find((item) => item.time === input.time);
    if (!slot) {
      throw new ApiError(
        "That time is not on the schedule. Please pick another slot.",
        409,
      );
    }
    if (!slot.available) {
      throw new ApiError(
        "That time was just taken. Please choose another slot — the schedule has refreshed.",
        409,
      );
    }

    // Resolve "first available" to a real clinician who is accepting patients.
    const resolvedDoctorId =
      input.doctorId === "any"
        ? (doctors.find((doctor) => doctor.acceptingNewPatients)?.slug ?? doctors[0].slug)
        : input.doctorId;

    const appointment: Appointment = {
      id: `apt_${Date.now().toString(36)}`,
      reference: reference(),
      doctorId: resolvedDoctorId,
      doctorName: pickDoctorName(input.doctorId),
      date: input.date,
      time: input.time,
      durationMinutes: input.patientStatus === "new" ? 40 : 20,
      reason: input.reason,
      patientName: `${input.firstName} ${input.lastName}`.trim(),
      email: input.email,
      phone: input.phone,
      createdAt: new Date().toISOString(),
      status: "confirmed",
      location: `${clinic.address.street}, ${clinic.address.city}, ${clinic.address.state} ${clinic.address.zip}`,
    };

    // DOB, member ID and notes intentionally never reach localStorage.
    writeMemory("northfield:last-patient-details", {
      dob: input.dob ?? "",
      memberId: input.memberId ?? "",
      notes: input.notes ?? "",
    });

    const existing = confirmedAppointments();
    writeStore(KEYS.appointments, [...existing, appointment]);
    return appointment;
  },

  async cancelAppointment(referenceInput) {
    await sleep();
    const all = confirmedAppointments();
    const index = all.findIndex(
      (appointment) =>
        appointment.reference.toUpperCase() === referenceInput.toUpperCase(),
    );
    if (index === -1) {
      throw new ApiError(
        "We could not find that reference. Check your confirmation email or call (512) 555-0142.",
        404,
      );
    }
    const updated = [...all];
    updated[index] = { ...updated[index], status: "cancelled" };
    writeStore(KEYS.appointments, updated);
    return { reference: updated[index].reference, status: "cancelled" as const };
  },

  async submitContact(input: ContactInput) {
    await sleep();
    maybeFail();
    const existing = readStore<ContactInput[]>(KEYS.contact, []);
    writeStore(KEYS.contact, [...existing, input]);
    return {
      ok: true,
      message: "Message received. Our front desk replies within one business day.",
    };
  },

  async requestDemo(input: DemoRequestInput) {
    await sleep();
    maybeFail();
    const existing = readStore<DemoRequestInput[]>(KEYS.demoRequests, []);
    writeStore(KEYS.demoRequests, [...existing, input]);
    return {
      ok: true as const,
      message:
        "Request received. We will reply within one business day with a demo link and the seven-minute script.",
    };
  },

  async submitRefillRequest(input: RefillRequestInput) {
    await sleep();
    maybeFail();
    // Memory only: the payload contains a date of birth.
    const existing = readStore<RefillRequestInput[]>("northfield:refills", []);
    writeMemory("northfield:refills", [...existing, input]);
    return {
      ok: true,
      message: `Refill request sent to your care team. Most routine refills are processed within one business day.`,
    };
  },

  async submitRecordsRequest(input: RecordsRequestInput) {
    await sleep();
    maybeFail();
    const existing = readStore<RecordsRequestInput[]>("northfield:records", []);
    writeMemory("northfield:records", [...existing, input]);
    return {
      ok: true,
      message:
        "Records request received. Our team verifies identity before releasing anything.",
    };
  },

  async checkInsurance(carrier, memberId) {
    await sleep(500, 900);
    const query = carrier.trim().toLowerCase();
    if (query.length < 2) {
      throw new ApiError("Enter the name of your insurance plan.", 400);
    }
    const aliases: Record<string, string> = {
      bcbs: "blue cross",
      "blue cross": "blue cross",
      uhc: "united",
      united: "united",
      "blue shield": "blue cross",
      tricare: "tricare",
      medicare: "medicare",
      medicaid: "superior",
    };
    const expanded =
      Object.entries(aliases).find(([alias]) => query.includes(alias))?.[1] ?? query;
    const match = insurancePlans.find(
      (plan) =>
        plan.name.toLowerCase().includes(expanded) ||
        plan.shortName.toLowerCase().includes(expanded) ||
        expanded.includes(plan.shortName.toLowerCase()),
    );

    if (match) {
      return {
        accepted: true,
        planName: match.name,
        notes: `${match.name} is in network for primary care visits.${
          memberId ? " Bring your member ID and photo ID to your visit." : ""
        } We re-verify eligibility the day before your appointment.`,
        selfPayAvailable: true,
      };
    }
    return {
      accepted: false,
      notes:
        "We do not show that plan in network as of today. Call (512) 555-0142 and the billing team will check directly — plan lists change quarterly. Self-pay pricing is also available.",
      selfPayAvailable: true,
    };
  },

  async subscribeNewsletter(email) {
    await sleep(400, 700);
    maybeFail(0.04);
    const existing = readStore<string[]>(KEYS.newsletter, []);
    const normalized = email.trim().toLowerCase();
    if (existing.includes(normalized)) {
      return {
        subscribed: true,
        message: "You are already on the list. Nothing else to do.",
      };
    }
    writeStore(KEYS.newsletter, [...existing, normalized]);
    return {
      subscribed: true,
      message: "You are on the list. One short note each season — no marketing blasts.",
    };
  },

  async submitApplication(input: ApplicationInput) {
    await sleep();
    maybeFail();
    const existing = readStore<ApplicationInput[]>(KEYS.applications, []);
    writeStore(KEYS.applications, [...existing, input]);
    return {
      ok: true,
      message:
        "Application received. Our practice manager reviews every application personally and replies within five business days.",
    };
  },

  async getDoctors(filters?: DoctorFilters) {
    await sleep(220, 460);
    let result: Doctor[] = [...doctors];
    if (filters?.specialty) {
      result = result.filter((doctor) => doctor.specialty === filters.specialty);
    }
    if (filters?.language) {
      result = result.filter((doctor) =>
        doctor.languages.includes(filters.language as string),
      );
    }
    if (typeof filters?.acceptingNewPatients === "boolean") {
      result = result.filter(
        (doctor) => doctor.acceptingNewPatients === filters.acceptingNewPatients,
      );
    }
    return result;
  },

  async getServices(category?: ServiceCategory | "All") {
    await sleep(180, 380);
    if (!category || category === "All") return [...services];
    return services.filter((service) => service.categories.includes(category));
  },

  async getPosts() {
    await sleep(180, 360);
    return [...posts];
  },

  async searchFAQ(query: string): Promise<Faq[]> {
    await sleep(150, 320);
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [...faqs];
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(normalized) ||
        faq.answer.toLowerCase().includes(normalized) ||
        faq.category.toLowerCase().includes(normalized),
    );
  },
};
