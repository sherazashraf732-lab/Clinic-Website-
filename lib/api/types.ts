/**
 * Domain types shared by the data layer, the mock API and the UI.
 * TODO(backend): keep these types as the contract with the real EHR API.
 */

export type ServiceCategory = "Preventive" | "Chronic" | "Women" | "Same-day" | "Virtual";

export interface DoctorReview {
  name: string;
  rating: number;
  date: string;
  text: string;
}

export interface Doctor {
  slug: string;
  name: string;
  shortName: string;
  title: string;
  credentials: string;
  specialty: string;
  yearsInPractice: number;
  education: string[];
  residency: string;
  boardCertification: string;
  languages: string[];
  bio: string[];
  quote: string;
  interests: string[];
  nextAvailable: string;
  acceptingNewPatients: boolean;
  initials: string;
  tint: "pine" | "sage" | "amber" | "clay";
  rating: { value: number; count: number };
  reviews: DoctorReview[];
}

export interface ServiceStep {
  title: string;
  body: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  slug: string;
  name: string;
  shortName: string;
  categories: ServiceCategory[];
  tagline: string;
  summary: string;
  overview: string[];
  whatToExpect: ServiceStep[];
  conditions: string[];
  preparation: string[];
  insuranceNote: string;
  relatedDoctors: string[];
  faqs: ServiceFaq[];
  duration: string;
  icon: string;
  featured: boolean;
}

export interface InsurancePlan {
  name: string;
  shortName: string;
  category: "Commercial" | "Government" | "Marketplace";
  note?: string;
}

export interface SelfPayPrice {
  service: string;
  price: number;
  note: string;
}

export interface Testimonial {
  id: string;
  name: string;
  context: string;
  quote: string;
  rating: number;
  service: string;
}

export type FaqCategory =
  | "Insurance"
  | "New patients"
  | "Appointments"
  | "Prescriptions"
  | "Records"
  | "Portal"
  | "Telehealth"
  | "Billing"
  | "After hours"
  | "Accessibility";

export interface Faq {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  date: string;
  body: string;
  keyPoints: string[];
}

export interface CareerOpening {
  id: string;
  title: string;
  type: string;
  location: string;
  department: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface Location {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  parking: string;
  accessibility: string;
  transit: string;
  hours: string[];
  services: string[];
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalPage {
  slug: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

/* ---------------------------- Scheduling --------------------------- */

export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string;
  time: string;
  label: string;
  available: boolean;
}

export interface PatientStatus {
  value: "new" | "returning";
}

export interface AppointmentInput {
  reason: string;
  patientStatus: "new" | "returning";
  doctorId: string;
  date: string;
  time: string;
  firstName: string;
  lastName: string;
  dob: string;
  phone: string;
  email: string;
  insuranceCarrier?: string;
  memberId?: string;
  notes?: string;
}

export interface Appointment {
  id: string;
  reference: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  durationMinutes: number;
  reason: string;
  patientName: string;
  email: string;
  phone: string;
  createdAt: string;
  status: "confirmed" | "cancelled";
  location: string;
}

/* ------------------------------- Forms ----------------------------- */

export interface ContactInput {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
}

export interface RefillRequestInput {
  firstName: string;
  lastName: string;
  dob: string;
  phone: string;
  medication: string;
  pharmacy: string;
  notes?: string;
}

export interface RecordsRequestInput {
  firstName: string;
  lastName: string;
  dob: string;
  email: string;
  phone: string;
  recordsFor: string;
  dateRange: string;
  deliveryMethod: "portal" | "email" | "mail" | "pickup";
  notes?: string;
}

export interface ApplicationInput {
  roleId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  experience: string;
  message: string;
}

export interface InsuranceCheckResult {
  accepted: boolean;
  notes: string;
  planName?: string;
  selfPayAvailable: boolean;
}

export interface DemoRequestInput {
  name: string;
  email: string;
  practice: string;
  role: string;
  weeklyVisits?: string;
  message?: string;
}

export interface NewsletterResult {
  subscribed: boolean;
  message: string;
}

export interface DoctorFilters {
  specialty?: string;
  language?: string;
  acceptingNewPatients?: boolean;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
}
