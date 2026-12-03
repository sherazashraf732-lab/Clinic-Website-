import type {
  Appointment,
  AppointmentInput,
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
  ApplicationInput,
} from "./types";

/**
 * The only API surface the UI is allowed to touch.
 *
 * Today this is implemented by lib/api/mock.ts. When the real backend exists,
 * swap the implementation exported from lib/api/index.ts — no component changes.
 *
 * TODO(backend): replace with a client that calls the clinic's scheduling (Athena,
 * DrChrono, NextGen) and communications providers, keeping these signatures.
 */
export interface ClinicApi {
  getAvailability(doctorId: string, date: string): Promise<TimeSlot[]>;
  createAppointment(input: AppointmentInput): Promise<Appointment>;
  cancelAppointment(
    reference: string,
  ): Promise<{ reference: string; status: "cancelled" }>;
  submitContact(input: ContactInput): Promise<{ ok: true; message: string }>;
  requestDemo(input: DemoRequestInput): Promise<{ ok: true; message: string }>;
  submitRefillRequest(input: RefillRequestInput): Promise<{ ok: true; message: string }>;
  submitRecordsRequest(
    input: RecordsRequestInput,
  ): Promise<{ ok: true; message: string }>;
  checkInsurance(carrier: string, memberId?: string): Promise<InsuranceCheckResult>;
  subscribeNewsletter(email: string): Promise<NewsletterResult>;
  submitApplication(input: ApplicationInput): Promise<{ ok: true; message: string }>;
  getDoctors(filters?: DoctorFilters): Promise<Doctor[]>;
  getServices(category?: ServiceCategory | "All"): Promise<Service[]>;
  getPosts(): Promise<Post[]>;
  searchFAQ(query: string): Promise<Faq[]>;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status = 400, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
