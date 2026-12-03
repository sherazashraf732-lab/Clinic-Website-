import type { Faq, FaqCategory } from "@/lib/api/types";

/** TODO(content): review answers with the practice manager before launch. */
export const faqs: Faq[] = [
  {
    id: "insurance-accepted",
    category: "Insurance",
    question: "Which insurance plans do you accept?",
    answer:
      "We accept most major commercial plans including Aetna, Blue Cross Blue Shield of Texas, Cigna, UnitedHealthcare and Humana, plus Medicare, Tricare and a range of Medicare Advantage and marketplace plans. The full list is on the Insurance & Billing page. Because participation changes quarterly, we verify your specific plan when you book.",
  },
  {
    id: "new-patient-first-visit",
    category: "New patients",
    question: "What happens at a first visit?",
    answer:
      "First visits are forty minutes. Your clinician reviews your history and medications, does a focused exam, and spends real time on whatever prompted the visit. Bring your medication list, insurance card and photo ID. You do not need to arrive early to fill out paperwork — it is all in the portal.",
  },
  {
    id: "new-patient-accepting",
    category: "New patients",
    question: "Are you accepting new patients?",
    answer:
      "Yes. All five clinicians are accepting new patients except Dr. Kim, who maintains a waitlist for cardiometabolic care. You can book online as a new patient without calling first.",
  },
  {
    id: "cancellation-policy",
    category: "Appointments",
    question: "What is your cancellation policy?",
    answer:
      "Please give at least 24 hours' notice. Late cancellations and no-shows may carry a $40 fee, which we waive for emergencies and for patients with financial hardship. You can cancel or reschedule from the confirmation email or by calling the front desk.",
  },
  {
    id: "refills",
    category: "Prescriptions",
    question: "How do I request a prescription refill?",
    answer:
      "Use the refill form on the Patient Portal page or message us in the portal. Include the medication name and your pharmacy. Routine refills are usually processed within one business day. Controlled substances require an appointment and cannot be refilled by form.",
  },
  {
    id: "records",
    category: "Records",
    question: "How do I get a copy of my medical records?",
    answer:
      "Submit the records request form on the Patient Portal page. Records are released after identity verification, typically within five business days. There is no charge for records sent directly to another provider; patient copies may carry a small per-page fee under Texas law.",
  },
  {
    id: "portal",
    category: "Portal",
    question: "How do I sign up for the patient portal?",
    answer:
      "You will receive an invitation by email after your first visit. If you have not received one, call the front desk and we will resend it. The portal shows labs, visit notes, medications and messages, and it is where video visits happen.",
  },
  {
    id: "telehealth-when",
    category: "Telehealth",
    question: "When should I choose a video visit instead of coming in?",
    answer:
      "Video works well for medication follow-ups, results reviews, rashes, cold symptoms and mental health check-ins. Anything that needs hands — an ear exam, a joint, an abdominal exam — should be in person. If we start a video visit and decide you need to be seen, we will fit you in the same day at no extra visit charge.",
  },
  {
    id: "billing-estimate",
    category: "Billing",
    question: "Can I get an estimate before my visit?",
    answer:
      "Yes. Call the billing team with your plan details and the reason for your visit and we will give you a good-faith estimate, as required by the No Surprises Act. Self-pay prices are published on the Insurance & Billing page.",
  },
  {
    id: "after-hours",
    category: "After hours",
    question: "What do I do after hours?",
    answer:
      "Call the nurse line at (512) 555-0145 — it is answered 24/7 by Northfield nurses. For chest pain, difficulty breathing, stroke symptoms, severe bleeding or a serious injury, call 911 or go to the nearest emergency department. Do not wait for a callback.",
  },
  {
    id: "languages",
    category: "Accessibility",
    question: "Do you offer care in languages other than English?",
    answer:
      "Yes. Dr. Rao and Priya Shah speak Hindi, and Dr. Ortiz and Priya Shah speak Spanish. We also use a professional interpreter service at no cost for any language, including American Sign Language, and can arrange it for in-person or video visits.",
  },
  {
    id: "what-to-bring",
    category: "New patients",
    question: "What should I bring to my appointment?",
    answer:
      "Bring a photo ID, your insurance card, every medication bottle you take (including supplements), and any outside records or recent labs. For a physical, check your portal message about fasting. For a sports physical, bring the school's form and a parent or guardian if the patient is under 18.",
  },
];

export const faqCategories: Array<FaqCategory | "All"> = [
  "All",
  "Insurance",
  "New patients",
  "Appointments",
  "Prescriptions",
  "Records",
  "Portal",
  "Telehealth",
  "Billing",
  "After hours",
  "Accessibility",
];

export const homeFaqIds = [
  "new-patient-first-visit",
  "insurance-accepted",
  "telehealth-when",
  "refills",
  "cancellation-policy",
];
