import type { Testimonial } from "@/lib/api/types";

/** TODO(content): replace with verified, consented patient reviews. */
export const testimonials: Testimonial[] = [
  {
    id: "t1",
    name: "Margaret L.",
    context: "Patient since 2014 · Annual physical",
    quote:
      "I have never once felt like a number here. Dr. Rao remembers the details of my life, not just my chart, and that is why I drive across town to keep coming.",
    rating: 5,
    service: "Annual physicals",
  },
  {
    id: "t2",
    name: "Devin R.",
    context: "New patient · Same-day visit",
    quote:
      "I called at 8:10 with a sinus infection and was in a room by 8:40. No urgent care, no repeat paperwork, no two-hour wait. I switched my whole family the same week.",
    rating: 5,
    service: "Same-day sick visits",
  },
  {
    id: "t3",
    name: "Sofia G.",
    context: "Patient since 2019 · Women's health",
    quote:
      "Dr. Ortiz explained every option in Spanish and in English, then let me decide without pushing. I left feeling like an adult, not a case.",
    rating: 5,
    service: "Women's health",
  },
  {
    id: "t4",
    name: "Robert C.",
    context: "Patient since 2021 · Chronic care",
    quote:
      "My A1c came down two points in a year without a single lecture. Dr. Kim just kept showing me the trend and adjusting one thing at a time.",
    rating: 5,
    service: "Chronic disease management",
  },
  {
    id: "t5",
    name: "Priyanka M.",
    context: "Parent · Sports physicals",
    quote:
      "Both kids' UIL forms done in one Saturday morning visit, and Dr. Webb actually talked to them about their knees instead of rushing us out.",
    rating: 5,
    service: "Sports & school physicals",
  },
  {
    id: "t6",
    name: "Andrew B.",
    context: "Patient since 2017 · Telehealth",
    quote:
      "A fifteen-minute video visit sorted out my medication and saved me a half-day off work. The portal is genuinely easy, which I did not expect.",
    rating: 5,
    service: "Telehealth",
  },
];
