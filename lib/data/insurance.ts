import type { InsurancePlan, SelfPayPrice } from "@/lib/api/types";

/**
 * TODO(content): confirm every plan and price with the billing team before launch.
 * Plan participation changes quarterly — this list is illustrative.
 */
export const insurancePlans: InsurancePlan[] = [
  { name: "Aetna", shortName: "Aetna", category: "Commercial" },
  {
    name: "Blue Cross Blue Shield of Texas",
    shortName: "BCBS TX",
    category: "Commercial",
  },
  { name: "Cigna", shortName: "Cigna", category: "Commercial" },
  { name: "UnitedHealthcare", shortName: "United", category: "Commercial" },
  { name: "Humana", shortName: "Humana", category: "Commercial" },
  { name: "Oscar Health", shortName: "Oscar", category: "Marketplace" },
  { name: "Ambetter", shortName: "Ambetter", category: "Marketplace" },
  {
    name: "Medicare",
    shortName: "Medicare",
    category: "Government",
    note: "Part B accepted",
  },
  {
    name: "Tricare",
    shortName: "Tricare",
    category: "Government",
    note: "East region, Prime and Select",
  },
  {
    name: "Blue Cross Blue Shield Medicare Advantage",
    shortName: "BCBS MA",
    category: "Government",
  },
  { name: "Aetna Medicare Advantage", shortName: "Aetna MA", category: "Government" },
  {
    name: "UnitedHealthcare Medicare Advantage",
    shortName: "UHC MA",
    category: "Government",
  },
  { name: "Cigna HealthSpring", shortName: "HealthSpring", category: "Government" },
  {
    name: "Superior HealthPlan",
    shortName: "Superior",
    category: "Government",
    note: "Medicaid",
  },
  { name: "Superior Vision", shortName: "Superior Vision", category: "Commercial" },
  {
    name: "UnitedHealthcare Community Plan",
    shortName: "UHC Community",
    category: "Government",
  },
  { name: "Sendero IdealCare", shortName: "Sendero", category: "Government" },
  {
    name: "Scott & White Health Plan",
    shortName: "Baylor Scott & White",
    category: "Commercial",
  },
  {
    name: "Blue Cross Blue Shield Federal",
    shortName: "BCBS Federal",
    category: "Government",
  },
  { name: "HealthSmart", shortName: "HealthSmart", category: "Commercial" },
  { name: "MultiPlan / PHCS", shortName: "MultiPlan", category: "Commercial" },
  { name: "First Health", shortName: "First Health", category: "Commercial" },
  {
    name: "Three Rivers Provider Network",
    shortName: "Three Rivers",
    category: "Commercial",
  },
  { name: "Imagine360", shortName: "Imagine360", category: "Commercial" },
  { name: "Bright Health", shortName: "Bright", category: "Marketplace" },
  { name: "Friday Health Plans", shortName: "Friday", category: "Marketplace" },
  { name: "Oscar Small Group", shortName: "Oscar Group", category: "Commercial" },
  {
    name: "Aetna Better Health",
    shortName: "Aetna Better Health",
    category: "Government",
  },
  { name: "Cigna Medicare", shortName: "Cigna Medicare", category: "Government" },
  { name: "Humana Gold Plus", shortName: "Humana Gold", category: "Government" },
  { name: "WellCare", shortName: "WellCare", category: "Government" },
  { name: "Molina Healthcare", shortName: "Molina", category: "Government" },
  { name: "Amerigroup", shortName: "Amerigroup", category: "Government" },
  { name: "Care N' Care", shortName: "Care N' Care", category: "Government" },
  { name: "Devoted Health", shortName: "Devoted", category: "Government" },
  { name: "Alignment Health Plan", shortName: "Alignment", category: "Government" },
  {
    name: "Baylor Scott & White Health Plan Medicare",
    shortName: "BSW Medicare",
    category: "Government",
  },
  { name: "United Medical Resources", shortName: "UMR", category: "Commercial" },
  { name: "Meritain Health", shortName: "Meritain", category: "Commercial" },
  { name: "GEHA", shortName: "GEHA", category: "Government" },
  {
    name: "Blue Cross Blue Shield Blue Advantage",
    shortName: "BCBS Advantage",
    category: "Government",
  },
];

export const selfPayPrices: SelfPayPrice[] = [
  {
    service: "New patient visit",
    price: 185,
    note: "40 minutes, includes screening and a written plan",
  },
  { service: "Follow-up visit", price: 120, note: "20–30 minutes with your clinician" },
  { service: "Telehealth visit", price: 85, note: "15–20 minutes, browser-based" },
  {
    service: "Sports or school physical",
    price: 45,
    note: "Form completed at the visit",
  },
  {
    service: "Same-day sick visit",
    price: 120,
    note: "Includes strep or flu testing where indicated",
  },
  {
    service: "Annual physical (self-pay)",
    price: 245,
    note: "Labs billed separately at cost",
  },
];

export const billingFaqs = [
  {
    question: "Why did I get a bill after my preventive visit?",
    answer:
      "Preventive visits are covered at no cost, but if you and your clinician discuss a new symptom or change a medication for an existing problem, that portion may be billed as a problem visit. Federal rules require the two to be separated. We tell you when that is about to happen.",
  },
  {
    question: "Do you offer payment plans?",
    answer:
      "Yes, for balances over $200. Ask the billing team for an interest-free plan of up to six months. Nothing is sent to collections while a plan is active.",
  },
  {
    question: "What if my insurance denies a claim?",
    answer:
      "Call us before paying. Most denials are coding or eligibility issues we can correct. We appeal on your behalf when the service was appropriate.",
  },
  {
    question: "Can I pay my bill online?",
    answer:
      "Yes, through the billing portal. The link is on this page and on your statement. We accept card, HSA and FSA payments.",
  },
  {
    question: "Do you charge for forms?",
    answer:
      "Sports and school physical forms are included. Disability, FMLA and life insurance forms that require chart review carry a $25 administrative fee, waived for patients with financial hardship.",
  },
  {
    question: "Do you offer a financial assistance program?",
    answer:
      "Yes. Patients at or below 200% of the federal poverty level may qualify for a discounted sliding scale. Ask the front desk for an application — it takes about ten minutes to complete.",
  },
];
