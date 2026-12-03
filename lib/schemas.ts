import { z } from "zod";

/**
 * Validation shared by every form and by the API route handlers.
 * Never log the values of these schemas — they may contain PHI.
 */

const phonePattern = /^(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}$/;

export const phoneSchema = z
  .string()
  .trim()
  .min(10, "Enter a phone number we can reach you on.")
  .regex(phonePattern, "Enter a 10-digit US phone number.");

export const optionalPhoneSchema = z.union([z.literal(""), phoneSchema]);

export const dobSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date picker or type YYYY-MM-DD.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    const now = new Date();
    const min = new Date();
    min.setFullYear(now.getFullYear() - 120);
    return date <= now && date >= min;
  }, "Enter a valid date of birth.");

/* ------------------------------- Contact ---------------------------- */

export const contactTopics = [
  "General question",
  "New patient",
  "Appointment help",
  "Billing",
  "Records",
  "Feedback",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name.").max(80),
  email: z.string().trim().email("Enter an email address we can reply to."),
  phone: optionalPhoneSchema,
  topic: z.enum(contactTopics, { errorMap: () => ({ message: "Choose a topic." }) }),
  message: z
    .string()
    .trim()
    .min(10, "A sentence or two helps us route your message.")
    .max(2000, "Please keep this under 2000 characters."),
});
export type ContactFormValues = z.infer<typeof contactSchema>;

/* ------------------------------ Newsletter -------------------------- */

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});
export type NewsletterFormValues = z.infer<typeof newsletterSchema>;

/* --------------------------- Insurance check ------------------------ */

export const insuranceCheckSchema = z.object({
  carrier: z.string().trim().min(2, "Enter your insurance carrier."),
  memberId: z
    .string()
    .trim()
    .max(40, "Member IDs are shorter than that.")
    .optional()
    .or(z.literal("")),
});
export type InsuranceCheckValues = z.infer<typeof insuranceCheckSchema>;

/* ------------------------------- Refills ---------------------------- */

export const refillSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  dob: dobSchema,
  phone: phoneSchema,
  medication: z.string().trim().min(2, "Which medication do you need refilled?"),
  pharmacy: z.string().trim().min(2, "Tell us the pharmacy name and location."),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});
export type RefillFormValues = z.infer<typeof refillSchema>;

/* ------------------------------- Records ---------------------------- */

export const recordsSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  dob: dobSchema,
  email: z.string().trim().email("Enter a valid email address."),
  phone: phoneSchema,
  recordsFor: z.string().trim().min(2, "What records do you need?"),
  dateRange: z.string().trim().min(2, "Which dates should we cover?"),
  deliveryMethod: z.enum(["portal", "email", "mail", "pickup"], {
    errorMap: () => ({ message: "Choose how you would like to receive records." }),
  }),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});
export type RecordsFormValues = z.infer<typeof recordsSchema>;

/* ------------------------------ Application ------------------------- */

export const applicationSchema = z.object({
  roleId: z.string().min(1, "Choose a role."),
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: phoneSchema,
  experience: z.string().trim().min(1, "Tell us how many years of experience you have."),
  message: z
    .string()
    .trim()
    .min(20, "A few sentences about why this role fits you.")
    .max(2000),
});
export type ApplicationFormValues = z.infer<typeof applicationSchema>;

/* ------------------------------- Booking ---------------------------- */

export const bookingReasons = [
  "Annual physical",
  "New or worsening symptom",
  "Chronic condition follow-up",
  "Women's health",
  "Vaccination or travel",
  "Mental health",
  "Lab or results review",
  "Something else",
] as const;

export const bookingStepOneSchema = z.object({
  reason: z.enum(bookingReasons, {
    errorMap: () => ({ message: "Choose a reason for your visit." }),
  }),
  patientStatus: z.enum(["new", "returning"], {
    errorMap: () => ({ message: "Let us know if you are a new or returning patient." }),
  }),
});
export type BookingStepOneValues = z.infer<typeof bookingStepOneSchema>;

export const bookingStepTwoSchema = z.object({
  doctorId: z.string().min(1, "Choose a clinician or first available."),
});
export type BookingStepTwoValues = z.infer<typeof bookingStepTwoSchema>;

export const bookingStepThreeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date."),
  time: z.string().min(1, "Choose a time."),
});
export type BookingStepThreeValues = z.infer<typeof bookingStepThreeSchema>;

export const patientDetailsSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  dob: dobSchema,
  phone: phoneSchema,
  email: z.string().trim().email("Enter an email for your confirmation."),
  insuranceCarrier: z.string().trim().max(80).optional().or(z.literal("")),
  memberId: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  consent: z.boolean().refine((value) => value === true, {
    message: "Please confirm you understand this is a request, not a diagnosis.",
  }),
});
export type PatientDetailsValues = z.infer<typeof patientDetailsSchema>;

export const appointmentInputSchema = z.object({
  reason: z.string().min(2),
  patientStatus: z.enum(["new", "returning"]),
  doctorId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().min(4),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dob: dobSchema.optional().or(z.literal("")),
  phone: phoneSchema,
  email: z.string().email(),
  insuranceCarrier: z.string().max(80).optional(),
  memberId: z.string().max(40).optional(),
  notes: z.string().max(500).optional(),
});
export type AppointmentInputValues = z.infer<typeof appointmentInputSchema>;

/* ------------------------------- Cancel ----------------------------- */

export const cancelSchema = z.object({
  reference: z
    .string()
    .trim()
    .min(4, "Enter the reference from your confirmation.")
    .max(20),
});
export type CancelFormValues = z.infer<typeof cancelSchema>;

/* ---------------------------- Platform demo -------------------------- */
export const demoRequestSchema = z.object({
  name: z.string().trim().min(2, "Your name is required."),
  email: z.string().trim().email("Enter a work email."),
  practice: z.string().trim().min(2, "Clinic or practice name is required."),
  role: z.enum(["Owner", "Clinician", "Practice manager", "Front desk", "Billing", "Other"]),
  weeklyVisits: z.string().trim().max(20).optional().or(z.literal("")),
  message: z.string().trim().max(800).optional().or(z.literal("")),
});
export type DemoRequestValues = z.infer<typeof demoRequestSchema>;
export const demoRoles = ["Owner", "Clinician", "Practice manager", "Front desk", "Billing", "Other"] as const;
