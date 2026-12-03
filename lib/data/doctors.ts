import type { Doctor } from "@/lib/api/types";

/**
 * Fictional clinicians for demo purposes.
 * TODO(content): replace with real photography and verified credentials.
 * TODO(backend): nextAvailable should come from the scheduling system.
 */
export const doctors: Doctor[] = [
  {
    slug: "anita-rao",
    name: "Dr. Anita Rao, MD",
    shortName: "Dr. Rao",
    title: "Internal Medicine",
    credentials: "MD, FACP",
    specialty: "Internal Medicine",
    yearsInPractice: 14,
    education: [
      "UT Southwestern Medical School, MD",
      "University of Texas at Austin, BS Biology",
    ],
    residency: "Johns Hopkins Bayview — Internal Medicine",
    boardCertification: "American Board of Internal Medicine (ABIM)",
    languages: ["English", "Hindi"],
    bio: [
      "Dr. Rao founded Northfield in 2008 after a decade of hospital medicine, with a simple thesis: most of what keeps people well happens in a room with a door, a chair and enough time. She still keeps the first visit at forty minutes.",
      "Her practice leans toward complex internal medicine — patients managing several conditions at once, medication lists that have grown complicated, and the quiet work of catching something early. She is happiest when a patient leaves understanding their own numbers.",
      "Outside the clinic she teaches residents at Dell Medical School, runs a monthly case conference for the practice, and is a reliably slow trail runner in the greenbelt.",
    ],
    quote:
      "The most useful thing I do all day is sit still and let someone finish their sentence.",
    interests: [
      "Complex chronic illness",
      "Preventive screening",
      "Hypertension",
      "Medical education",
    ],
    nextAvailable: "Tomorrow · 9:20 AM",
    acceptingNewPatients: true,
    initials: "AR",
    tint: "pine",
    rating: { value: 4.9, count: 612 },
    reviews: [
      {
        name: "Margaret L.",
        rating: 5,
        date: "2026-09-14",
        text: "Dr. Rao is the first doctor who asked what my week actually looks like before changing my medication. It made the plan possible.",
      },
      {
        name: "Dev S.",
        rating: 5,
        date: "2026-07-02",
        text: "She explains labs like a teacher, not a gatekeeper. I left knowing exactly what we were watching and why.",
      },
      {
        name: "Carol T.",
        rating: 5,
        date: "2026-04-21",
        text: "Found something on a routine physical that two other offices had missed. Calm, thorough, never alarmist.",
      },
    ],
  },
  {
    slug: "marcus-webb",
    name: "Dr. Marcus Webb, DO",
    shortName: "Dr. Webb",
    title: "Family Medicine",
    credentials: "DO",
    specialty: "Family Medicine",
    yearsInPractice: 11,
    education: [
      "Texas College of Osteopathic Medicine, DO",
      "Texas A&M University, BS Kinesiology",
    ],
    residency: "Baylor Scott & White — Family Medicine",
    boardCertification: "American Board of Family Medicine (ABFM)",
    languages: ["English"],
    bio: [
      "Dr. Webb sees whole households — the newborn, the grandparents and everyone in between. He joined Northfield in 2016 after six years in a community health center, and brings that same plain-spoken pace to the exam room.",
      "He handles the everyday work of family medicine: school and sports physicals, asthma, thyroid, skin procedures, and the annual visit that turns into a real conversation about sleep and stress. He is known for writing instructions on paper, in handwriting patients can read.",
      "He coaches a middle-school soccer team on Saturdays and will happily argue about breakfast tacos.",
    ],
    quote:
      "Family medicine means I get to know the household, not just the chart. That changes what I ask.",
    interests: [
      "Pediatric and adolescent care",
      "Asthma and allergies",
      "Minor procedures",
      "Sports medicine",
    ],
    nextAvailable: "Today · 2:40 PM",
    acceptingNewPatients: true,
    initials: "MW",
    tint: "sage",
    rating: { value: 4.9, count: 488 },
    reviews: [
      {
        name: "Jenna R.",
        rating: 5,
        date: "2026-10-03",
        text: "Both of my kids ask to see Dr. Webb. He talks to them, not over them. That is rare.",
      },
      {
        name: "Paul M.",
        rating: 4,
        date: "2026-06-19",
        text: "Straightforward and unhurried. Wait was about ten minutes and he still took time to answer everything.",
      },
    ],
  },
  {
    slug: "lena-ortiz",
    name: "Dr. Lena Ortiz, MD",
    shortName: "Dr. Ortiz",
    title: "Women's Health & Family Medicine",
    credentials: "MD",
    specialty: "Women's Health",
    yearsInPractice: 9,
    education: ["Baylor College of Medicine, MD", "Rice University, BA Sociology"],
    residency: "University of Texas Health Austin — Family Medicine",
    boardCertification: "American Board of Family Medicine (ABFM)",
    languages: ["English", "Spanish"],
    bio: [
      "Dr. Ortiz practices family medicine with a focus on women's health across the whole arc of life — adolescence, pregnancy planning, menopause and the years in between. She is Northfield's lead for cervical and breast cancer screening.",
      "She trained in a bilingual clinic and runs the practice's Spanish-language health nights. Her exam-room style is direct and warm: options laid out clearly, decisions left with the patient.",
      "She keeps a small garden that is mostly tomatoes and is currently learning to make mole from her grandmother's index cards.",
    ],
    quote: "I want every patient to leave knowing they had a real choice, not a default.",
    interests: [
      "Women's preventive care",
      "Contraception counselling",
      "Perimenopause",
      "Bilingual care",
    ],
    nextAvailable: "Thu · 10:00 AM",
    acceptingNewPatients: true,
    initials: "LO",
    tint: "clay",
    rating: { value: 5.0, count: 401 },
    reviews: [
      {
        name: "Sofia G.",
        rating: 5,
        date: "2026-08-27",
        text: "Fue la primera vez que entendí todas mis opciones. Dr. Ortiz se toma el tiempo necesario.",
      },
      {
        name: "Hannah B.",
        rating: 5,
        date: "2026-05-11",
        text: "Thorough, kind, and never rushed. She followed up personally with my results a day later.",
      },
    ],
  },
  {
    slug: "james-kim",
    name: "Dr. James Kim, MD",
    shortName: "Dr. Kim",
    title: "Cardiometabolic & Internal Medicine",
    credentials: "MD",
    specialty: "Cardiometabolic",
    yearsInPractice: 16,
    education: [
      "Emory University School of Medicine, MD",
      "Georgia Tech, BS Biomedical Engineering",
    ],
    residency: "Duke University — Internal Medicine",
    boardCertification: "American Board of Internal Medicine (ABIM)",
    languages: ["English"],
    bio: [
      "Dr. Kim focuses on the cluster of conditions that tend to travel together: blood pressure, cholesterol, blood sugar and weight. He joined Northfield in 2019 to build a cardiometabolic program that stays in primary care rather than handing patients off.",
      "His visits are data-heavy in the best way — he will draw the trend line on the back of the visit summary and explain what changed and what did not. He is an enthusiastic, if intermittent, cyclist.",
    ],
    quote: "Trends beat snapshots. One number tells you almost nothing on its own.",
    interests: [
      "Diabetes",
      "Hypertension",
      "Cholesterol management",
      "Weight management",
    ],
    nextAvailable: "Mon · 8:20 AM",
    acceptingNewPatients: false,
    initials: "JK",
    tint: "amber",
    rating: { value: 4.8, count: 356 },
    reviews: [
      {
        name: "Robert C.",
        rating: 5,
        date: "2026-09-30",
        text: "Dr. Kim showed me five years of my own numbers on one page. First time it made sense.",
      },
      {
        name: "Nadia F.",
        rating: 4,
        date: "2026-03-08",
        text: "Very knowledgeable and practical. Booked out a few weeks but worth the wait.",
      },
    ],
  },
  {
    slug: "priya-shah",
    name: "Priya Shah, FNP-C",
    shortName: "Priya",
    title: "Nurse Practitioner · Same-day care",
    credentials: "FNP-C",
    specialty: "Same-day & Sick Visits",
    yearsInPractice: 7,
    education: ["University of Texas at Austin, MSN", "UT Health San Antonio, BSN"],
    residency: "Family Nurse Practitioner residency — People's Community Clinic",
    boardCertification: "American Academy of Nurse Practitioners (AANP)",
    languages: ["English", "Hindi", "Spanish"],
    bio: [
      "Priya runs Northfield's same-day clinic, which means she sees the fevers, the sprains, the sinus infections and the worried-parent visits that cannot wait for a scheduled appointment. She also handles a large share of the practice's vaccinations and travel medicine.",
      "Her patients describe her as fast without being rushed — she is exceptionally good at explaining when something does not need an antibiotic, and why. She precepts nurse practitioner students two afternoons a month.",
    ],
    quote:
      "Same-day care is still care. The visit is short, so the listening has to be better.",
    interests: ["Acute illness", "Vaccinations", "Travel medicine", "Adolescent health"],
    nextAvailable: "Today · 11:40 AM",
    acceptingNewPatients: true,
    initials: "PS",
    tint: "sage",
    rating: { value: 4.9, count: 283 },
    reviews: [
      {
        name: "Elena V.",
        rating: 5,
        date: "2026-10-12",
        text: "Walked in at 4:40 with a bad sinus infection, out by 5:20 with a plan. Priya was excellent.",
      },
      {
        name: "Tomas A.",
        rating: 5,
        date: "2026-08-01",
        text: "She told me I did not need antibiotics and explained exactly what to do instead. It worked.",
      },
    ],
  },
];

export function getDoctorBySlug(slug: string): Doctor | undefined {
  return doctors.find((doctor) => doctor.slug === slug);
}

export const doctorSpecialties = Array.from(
  new Set(doctors.map((doctor) => doctor.specialty)),
).sort();

export const doctorLanguages = Array.from(
  new Set(doctors.flatMap((doctor) => doctor.languages)),
).sort();
