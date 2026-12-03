import type { Service, ServiceCategory } from "@/lib/api/types";

/**
 * Fictional service catalogue.
 * TODO(content): confirm clinical copy, preparation instructions and pricing with the practice.
 */
export const services: Service[] = [
  {
    slug: "annual-physicals",
    name: "Annual Physicals & Preventive Care",
    shortName: "Annual physicals",
    categories: ["Preventive"],
    tagline: "One thorough visit a year, built around your actual life.",
    summary:
      "A full-picture exam with labs, screening and a plan you can keep. First visits run forty minutes so nothing gets skipped.",
    overview: [
      "A yearly physical is the anchor of primary care. We review your history, medications and family risks, then check the things that change quietly: blood pressure, weight, cholesterol, blood sugar and, depending on your age, screening for cervical, colorectal and lung cancer.",
      "The visit is not a checklist. If your labs are normal but your sleep is not, that is the conversation we have. You leave with a written summary, any referrals you need, and a clear date for what comes next.",
    ],
    whatToExpect: [
      {
        title: "Before the visit",
        body: "Complete the health history in your portal. If you have outside records or recent labs, send them ahead so we are not repeating tests.",
      },
      {
        title: "During the visit",
        body: "About forty minutes: vitals, a physical exam, a review of your numbers and time for the questions that do not fit in a fifteen-minute slot.",
      },
      {
        title: "After the visit",
        body: "Labs are drawn on site and posted to your portal within about 48 hours. Your clinician calls if anything needs a plan.",
      },
    ],
    conditions: [
      "Routine adult wellness",
      "Cardiovascular risk assessment",
      "Diabetes screening",
      "Cholesterol screening",
      "Cancer screening referrals",
      "Immunization review",
      "Sleep and stress concerns",
      "Family history assessment",
    ],
    preparation: [
      "Bring a list of every medication and supplement, including doses.",
      "Fasting is only needed if we have asked for a fasting lipid panel — check your portal message.",
      "Bring your insurance card and photo ID.",
      "Wear loose clothing and skip caffeine for two hours before your blood pressure check.",
    ],
    insuranceNote:
      "Most annual physicals are covered at no cost by commercial plans and Medicare. If a concern turns into a separate problem visit during the same appointment, a cost-share may apply — we tell you before that happens.",
    relatedDoctors: ["anita-rao", "marcus-webb", "james-kim"],
    faqs: [
      {
        question: "How often should I have a physical?",
        answer:
          "Most adults do well with one visit a year, though the interval changes with age and conditions. Your clinician will give you a specific recall date rather than a vague 'see you next year'.",
      },
      {
        question: "Can I get my labs before the visit?",
        answer:
          "Yes, if your clinician orders them in advance we can draw them up to two weeks before, so we can discuss results in person.",
      },
      {
        question: "What if I feel fine?",
        answer:
          "That is the point of preventive care — most of what we catch early is silent. The visit is also where screening and vaccinations get handled.",
      },
    ],
    duration: "40 minutes for a first visit, 30 for a return",
    icon: "Stethoscope",
    featured: true,
  },
  {
    slug: "chronic-disease-management",
    name: "Chronic Disease Management",
    shortName: "Chronic care",
    categories: ["Chronic", "Preventive"],
    tagline: "Steady management for the conditions that need a long view.",
    summary:
      "Diabetes, hypertension, cholesterol, thyroid and asthma care with real trend data, on-site labs and a clinician who calls you back.",
    overview: [
      "Chronic conditions are managed in trends, not single visits. We track your numbers over time, adjust slowly where that is safer, and explain what each change is for. Our on-site lab means most adjustments can be made the same day rather than a week later.",
      "Between visits, the nurse line and portal messaging handle the small questions — a missed dose, a home reading that looks odd, a refill that needs renewing. You should not need an appointment to ask whether something is normal.",
    ],
    whatToExpect: [
      {
        title: "First visit",
        body: "A full medication and history review, baseline labs, and a written plan with target numbers you can actually read.",
      },
      {
        title: "Follow-ups",
        body: "Short, frequent visits — often video — until things are stable. Then every three to six months, depending on the condition.",
      },
      {
        title: "Ongoing",
        body: "Home readings, portal messages and annual screening keep the plan current without constant office trips.",
      },
    ],
    conditions: [
      "Type 2 diabetes",
      "Prediabetes",
      "Hypertension",
      "High cholesterol",
      "Hypothyroidism",
      "Asthma",
      "COPD",
      "Gout",
      "Osteoporosis",
    ],
    preparation: [
      "Bring your home blood pressure or glucose log if you keep one.",
      "Bring all medication bottles to the first visit, including over-the-counter drugs.",
      "Note any side effects you have had since the last visit.",
      "Fasting may be required for certain labs — we will tell you in advance.",
    ],
    insuranceNote:
      "Chronic care visits are billed as office visits and usually carry a copay. Many plans cover diabetes self-management education and nutrition counselling; we verify benefits before referring.",
    relatedDoctors: ["james-kim", "anita-rao", "priya-shah"],
    faqs: [
      {
        question: "Can I manage this mostly by video?",
        answer:
          "Often, yes. Stable diabetes or blood pressure can be managed largely through video visits plus twice-yearly in-person checks and labs.",
      },
      {
        question: "Do you use continuous glucose monitors?",
        answer:
          "Yes, for appropriate patients with diabetes. Our team handles the prior authorization and the training.",
      },
      {
        question: "Who adjusts my medication between visits?",
        answer:
          "Your clinician reviews portal messages and lab results daily, and will adjust or renew therapy without requiring a new appointment when it is safe to do so.",
      },
    ],
    duration: "30 minutes, plus labs",
    icon: "Activity",
    featured: true,
  },
  {
    slug: "womens-health",
    name: "Women's Health",
    shortName: "Women's health",
    categories: ["Women", "Preventive"],
    tagline: "Care across the whole arc, not just one decade.",
    summary:
      "Annual well-woman visits, cervical and breast screening, contraception, perimenopause and pregnancy planning — in one familiar room.",
    overview: [
      "Women's health at Northfield is primary care, not a separate silo. The clinician who does your Pap smear also knows your blood pressure, your medications and your family history, which means fewer repeat conversations and fewer missed interactions.",
      "We cover the full range: adolescent and young adult care, contraception, preconception planning, pregnancy-adjacent questions, perimenopause and postmenopausal health. Dr. Lena Ortiz leads the service and offers visits in English and Spanish.",
    ],
    whatToExpect: [
      {
        title: "Well-woman visit",
        body: "A conversation first, then the exam you have consented to. You can decline any part of it and still be seen.",
      },
      {
        title: "Screening",
        body: "Cervical screening on the schedule that fits your age and history; mammography referrals coordinated with imaging partners nearby.",
      },
      {
        title: "Follow-up",
        body: "Results in your portal within about 48 hours, with a call if anything needs a next step.",
      },
    ],
    conditions: [
      "Annual well-woman exams",
      "Cervical cancer screening",
      "Breast health and referrals",
      "Contraception counselling",
      "Irregular periods",
      "Perimenopause and menopause",
      "UTIs and vaginitis",
      "Preconception planning",
    ],
    preparation: [
      "Schedule cervical screening outside your period when possible.",
      "Avoid douching, spermicides or vaginal medication for 48 hours before a Pap.",
      "Bring a list of your menstrual history and any hormone therapy.",
      "Tell us if you have had an abnormal Pap or biopsy in the past.",
    ],
    insuranceNote:
      "Well-woman visits and cervical screening are typically covered with no cost share. Diagnostic visits for a specific problem are billed as office visits.",
    relatedDoctors: ["lena-ortiz", "priya-shah"],
    faqs: [
      {
        question: "Do I need a Pap every year?",
        answer:
          "Not usually. Depending on your age and prior results, screening is every three to five years, sometimes with an HPV co-test. We follow national guidelines and explain your specific interval.",
      },
      {
        question: "Can I be seen for a problem and my annual at the same time?",
        answer:
          "Often yes, though your insurer may apply a cost share to the problem portion. We tell you before the visit starts.",
      },
      {
        question: "Do you provide menopause care?",
        answer:
          "Yes — including discussion of hormone therapy, non-hormonal options and the risks specific to your history.",
      },
    ],
    duration: "30–40 minutes",
    icon: "HeartPulse",
    featured: true,
  },
  {
    slug: "same-day-sick-visits",
    name: "Same-Day Sick Visits",
    shortName: "Same-day visits",
    categories: ["Same-day"],
    tagline: "Get seen today, by someone who will still be your clinic next month.",
    summary:
      "Urgent slots held open every weekday and Saturday morning for infections, injuries and the things that cannot wait.",
    overview: [
      "We hold same-day appointments back every weekday and Saturday morning. Book online from 7:00 AM, or call when we open and we will find you a slot — new patients included.",
      "These visits are for problems that need attention within a day or two but are not emergencies: sinus and ear infections, strep throat, flu, UTIs, minor sprains, rashes and prescription refill issues. If something needs the ER, our nurses will tell you plainly and call ahead.",
    ],
    whatToExpect: [
      {
        title: "Book or call",
        body: "Same-day slots open online at 7:00 AM. If the schedule looks full, call the front desk — we keep a small buffer for triage.",
      },
      {
        title: "Arrive and check in",
        body: "Check in from your phone. Most same-day patients are roomed within fifteen minutes.",
      },
      {
        title: "Treatment plan",
        body: "We only prescribe antibiotics when they will help, and we explain the reasoning either way. Work or school notes are provided on request.",
      },
    ],
    conditions: [
      "Sinus and ear infections",
      "Strep throat and sore throat",
      "Influenza and COVID-19",
      "Urinary tract infections",
      "Rashes and skin infections",
      "Minor sprains and strains",
      "Pink eye",
      "Stomach bugs",
    ],
    preparation: [
      "Bring your insurance card and photo ID.",
      "Note when symptoms started and any fever readings.",
      "List medications you are already taking, especially antibiotics in the last three months.",
      "If you have a rash, avoid covering it with makeup or ointment before the visit.",
    ],
    insuranceNote:
      "Same-day visits are billed as office visits. Self-pay is $120 for a standard sick visit, and we publish the price before you book.",
    relatedDoctors: ["priya-shah", "marcus-webb"],
    faqs: [
      {
        question: "What counts as an emergency?",
        answer:
          "Chest pain, difficulty breathing, stroke symptoms, severe bleeding, a serious injury or a fever in an infant under three months — call 911 or go to the nearest ER.",
      },
      {
        question: "Can I be seen if I am not a patient?",
        answer:
          "Yes. New patients can use same-day slots, and we will set up your chart at check-in.",
      },
      {
        question: "Will I get a work note?",
        answer:
          "Yes, on request, covering the period your clinician judges appropriate — not simply the days you ask for.",
      },
    ],
    duration: "20 minutes",
    icon: "Thermometer",
    featured: true,
  },
  {
    slug: "telehealth",
    name: "Telehealth / Video Visits",
    shortName: "Video visits",
    categories: ["Virtual", "Same-day"],
    tagline: "The same clinician, from wherever your day put you.",
    summary:
      "Video appointments for follow-ups, refills, results reviews, rashes and mental health check-ins. No app to install.",
    overview: [
      "Video visits run in the browser through your patient portal — no download, no separate account. They are best for conversations that do not need hands: medication adjustments, lab reviews, follow-up on a stable condition, rashes and minor illnesses that can be assessed on camera.",
      "We will tell you honestly when something needs an in-person exam, and we hold same-day in-person slots for exactly that reason. A video visit that turns into an office visit the same day is not billed twice.",
    ],
    whatToExpect: [
      {
        title: "Before",
        body: "Check your camera and microphone in the portal. Have your medication list and any home readings ready.",
      },
      {
        title: "During",
        body: "Fifteen to twenty minutes with your clinician. If a prescription is needed, it is sent to your pharmacy before the call ends.",
      },
      {
        title: "After",
        body: "Visit notes and any orders appear in your portal. Labs can be drawn at the clinic at your convenience.",
      },
    ],
    conditions: [
      "Medication management",
      "Lab and imaging results review",
      "Rashes and minor skin concerns",
      "Cold, flu and sinus symptoms",
      "Mental health check-ins",
      "Contraception continuation",
      "Travel advice",
      "Follow-up after a hospital stay",
    ],
    preparation: [
      "Use a private, quiet space with reasonable light.",
      "Have your pharmacy name and address handy.",
      "Take your blood pressure at home beforehand if we asked for it.",
      "Join from the portal link five minutes early to test audio.",
    ],
    insuranceNote:
      "Most commercial plans, Medicare and Medicaid cover video visits for established patients. Self-pay is $85. Some plans require the same copay as an office visit.",
    relatedDoctors: ["anita-rao", "lena-ortiz", "james-kim"],
    faqs: [
      {
        question: "Can a new patient have a video visit?",
        answer:
          "For most concerns, the first visit should be in person so we can establish a baseline. Some simple issues can be handled by video — ask the front desk.",
      },
      {
        question: "What if the connection drops?",
        answer:
          "Your clinician will call the phone number on your chart and continue by phone. You are not charged twice.",
      },
      {
        question: "Can you prescribe from a video visit?",
        answer:
          "Yes for most non-controlled medications. Controlled substances generally require an in-person visit under Texas rules.",
      },
    ],
    duration: "15–20 minutes",
    icon: "Video",
    featured: false,
  },
  {
    slug: "lab-imaging",
    name: "On-site Lab & Imaging",
    shortName: "Lab & imaging",
    categories: ["Preventive", "Chronic"],
    tagline: "One building, one trip, results in about 48 hours.",
    summary:
      "Blood draws, EKG and X-ray in the suite next door, with results posted to your portal rather than mailed weeks later.",
    overview: [
      "Our draw station, EKG room and X-ray suite sit inside the clinic, so most orders are completed before you leave the building. That shortens the loop between a test, a result and a decision.",
      "Results are reviewed by your clinician and posted to your portal, typically within 48 hours for routine labs. Anything that needs action gets a phone call, not just a notification.",
    ],
    whatToExpect: [
      {
        title: "Walk-in draws",
        body: "Established patients with an order can walk in Monday to Friday, 7:30 AM to 5:30 PM, no appointment needed.",
      },
      {
        title: "Imaging",
        body: "X-ray is performed on site with a radiologist read. EKGs are done in the exam suite and read the same day.",
      },
      {
        title: "Results",
        body: "Posted to your portal in about 48 hours, with a call from your care team if a plan is needed.",
      },
    ],
    conditions: [
      "Routine blood work",
      "Diabetes and cholesterol panels",
      "Thyroid function",
      "Liver and kidney panels",
      "EKG",
      "Chest and extremity X-ray",
      "Strep and flu testing",
      "Urinalysis",
    ],
    preparation: [
      "Confirm whether your order requires fasting.",
      "Drink water before a blood draw — it makes the draw easier.",
      "Tell the tech about blood thinners before any procedure.",
      "Bring your order or portal code if you were referred externally.",
    ],
    insuranceNote:
      "Lab and imaging are billed to your insurance by the performing lab. Self-pay prices are available on request and are published at the front desk.",
    relatedDoctors: ["james-kim", "anita-rao"],
    faqs: [
      {
        question: "Do I need an appointment for blood work?",
        answer:
          "No. With an order on file, walk in any weekday between 7:30 AM and 5:30 PM.",
      },
      {
        question: "How soon will I hear about results?",
        answer:
          "Routine labs are typically posted within 48 hours. Some send-out tests take longer; the portal shows the expected date.",
      },
      {
        question: "Can I get labs ordered by another doctor drawn here?",
        answer:
          "Usually yes. Bring the order and your insurance card; we will confirm the lab accepts it.",
      },
    ],
    duration: "15 minutes for a draw",
    icon: "FlaskConical",
    featured: false,
  },
  {
    slug: "vaccinations-travel-medicine",
    name: "Vaccinations & Travel Medicine",
    shortName: "Vaccines & travel",
    categories: ["Preventive"],
    tagline: "Routine shots, travel prep and a plan for the trip itself.",
    summary:
      "Flu, COVID-19, shingles, Tdap and travel vaccines, plus a destination-specific plan built at least four weeks before you fly.",
    overview: [
      "Vaccination is the cheapest, most reliable preventive care there is. We stock the routine adult series — influenza, COVID-19, Tdap, shingles, pneumococcal and hepatitis B — and can order travel-specific vaccines with a few weeks' notice.",
      "Travel visits are a conversation, not a shopping list. We review your itinerary, season, activities and health history, then recommend only what is genuinely useful — including malaria prophylaxis and a traveler's diarrhea plan.",
    ],
    whatToExpect: [
      {
        title: "Routine vaccination",
        body: "Walk in Monday to Saturday during clinic hours. Bring your immunization record if you have one.",
      },
      {
        title: "Travel consult",
        body: "Book four to six weeks before departure. We review destinations, then order any vaccines not stocked on site.",
      },
      {
        title: "Documentation",
        body: "You receive a printed and portal copy of your immunization record, including an International Certificate where required.",
      },
    ],
    conditions: [
      "Influenza",
      "COVID-19",
      "Tdap and tetanus",
      "Shingles",
      "Pneumococcal",
      "Hepatitis A and B",
      "Typhoid",
      "Yellow fever referrals",
      "Malaria prophylaxis",
    ],
    preparation: [
      "Bring your prior immunization record.",
      "Book travel consults at least four weeks before departure.",
      "Tell us about immune suppression, pregnancy or allergies before any live vaccine.",
      "Wear a short-sleeved shirt for arm injections.",
    ],
    insuranceNote:
      "Most routine vaccines are covered preventively. Travel vaccines are often not covered — we quote the price before ordering.",
    relatedDoctors: ["priya-shah", "marcus-webb"],
    faqs: [
      {
        question: "Do I need an appointment for a flu shot?",
        answer: "No. Walk in Monday to Saturday during clinic hours.",
      },
      {
        question: "How late can I book a travel visit?",
        answer:
          "Four weeks is comfortable. Some vaccines need a series over several weeks, so earlier is better.",
      },
      {
        question: "Is yellow fever vaccine available?",
        answer:
          "Not on site. We refer to a certified travel clinic and coordinate the record with your chart.",
      },
    ],
    duration: "15 minutes, 30 for travel consults",
    icon: "Syringe",
    featured: false,
  },
  {
    slug: "mental-health-screening",
    name: "Mental Health Screening",
    shortName: "Mental health",
    categories: ["Preventive"],
    tagline: "A first conversation, in the room you already trust.",
    summary:
      "Confidential screening for depression, anxiety, sleep and alcohol use, with medication management and warm referrals to therapy.",
    overview: [
      "Primary care is where most mental health care actually starts, and it belongs in the same room as the rest of your health. We screen annually and whenever a patient asks — no referral needed, no separate intake.",
      "We manage mild to moderate depression and anxiety, including medication when appropriate, and we maintain a referral list of therapists in Austin with current openings. If someone needs specialist psychiatric care, we help make the connection rather than handing over a phone number.",
    ],
    whatToExpect: [
      {
        title: "Screening",
        body: "A short, private questionnaire before or during your visit. You can decline any question.",
      },
      {
        title: "Conversation",
        body: "A clinician discusses options — therapy, medication, sleep and lifestyle changes — without rushing to a prescription.",
      },
      {
        title: "Follow-up",
        body: "A check-in at two to four weeks, by video if that is easier, to see how the plan is working.",
      },
    ],
    conditions: [
      "Depression",
      "Anxiety",
      "Panic symptoms",
      "Insomnia",
      "Adjustment and stress",
      "Alcohol use screening",
      "Postpartum mood concerns",
      "Grief support referrals",
    ],
    preparation: [
      "Find a private space if the visit is by video.",
      "Bring a list of anything you are currently taking, including supplements.",
      "Note how many weeks you have felt this way — it helps guide treatment.",
      "You do not need to have it all figured out before the appointment.",
    ],
    insuranceNote:
      "Screening is part of preventive care and usually covered. Medication management visits are billed as office visits; therapy referrals are billed by the therapist.",
    relatedDoctors: ["anita-rao", "marcus-webb", "lena-ortiz"],
    faqs: [
      {
        question: "Is this confidential?",
        answer:
          "Yes, with the standard legal exceptions for imminent safety risk. Notes are part of your medical record and are protected by HIPAA.",
      },
      {
        question: "Do you prescribe antidepressants?",
        answer:
          "Yes, for appropriate patients, with follow-up at two to four weeks and a plan for how long to continue.",
      },
      {
        question: "What if I am in crisis right now?",
        answer:
          "Call or text 988 for the Suicide & Crisis Lifeline, or call 911. Do not wait for an appointment.",
      },
    ],
    duration: "30 minutes",
    icon: "Brain",
    featured: false,
  },
  {
    slug: "weight-management",
    name: "Weight Management",
    shortName: "Weight management",
    categories: ["Chronic"],
    tagline: "A clinical plan, not a diet with a copay.",
    summary:
      "Metabolic assessment, nutrition and activity planning, and medication where appropriate — reviewed every three months.",
    overview: [
      "Weight is a clinical signal, not a moral one. We start with a metabolic assessment — A1c, lipids, thyroid, blood pressure, sleep — because the useful plan depends on what is actually driving the number.",
      "Treatment is layered and honest: nutrition and movement first, structured programs where they help, and medication for patients who meet criteria, with a clear review at three months. We do not sell supplements and we do not promise a number.",
    ],
    whatToExpect: [
      {
        title: "Assessment",
        body: "Labs, body composition, sleep and medication review — including drugs that can work against weight loss.",
      },
      {
        title: "Plan",
        body: "A written plan with two or three specific changes, a movement target and a review date.",
      },
      {
        title: "Review",
        body: "Every three months. If the plan is not working, we change it rather than repeating it.",
      },
    ],
    conditions: [
      "Obesity",
      "Prediabetes",
      "Metabolic syndrome",
      "Weight regain after dieting",
      "Sleep apnea screening",
      "Medication-related weight gain",
      "Nutrition counselling referrals",
      "Bariatric surgery referral",
    ],
    preparation: [
      "Bring any prior lab work from the last year.",
      "Keep a three-day food and activity note — no judgement, just data.",
      "List all medications, including anything for mood or sleep.",
      "Consider bringing a family member if you would like support in the plan.",
    ],
    insuranceNote:
      "Office visits are billed as chronic care. Anti-obesity medications are covered by some plans and not others; we check benefits before prescribing and discuss self-pay costs.",
    relatedDoctors: ["james-kim", "anita-rao"],
    faqs: [
      {
        question: "Do you prescribe GLP-1 medications?",
        answer:
          "For patients who meet clinical criteria, yes — with a benefit check, a plan for supply interruptions and a review at three months.",
      },
      {
        question: "Is this a packaged program?",
        answer:
          "No. It is chronic care billed as office visits, with no membership fee or supplement sales.",
      },
      {
        question: "Will you work with my therapist or dietitian?",
        answer:
          "Yes, with your written permission we coordinate with anyone else on your care team.",
      },
    ],
    duration: "40 minutes for the first visit",
    icon: "Scale",
    featured: false,
  },
  {
    slug: "medicare-annual-wellness",
    name: "Medicare Annual Wellness Visits",
    shortName: "Medicare wellness",
    categories: ["Preventive"],
    tagline: "The visit Medicare built for planning ahead.",
    summary:
      "A no-cost yearly visit for Medicare patients to build a personalized prevention plan, review medications and screen for cognitive change.",
    overview: [
      "The Medicare Annual Wellness Visit is different from a physical: it is a planning visit, focused on prevention, risk and what should happen over the next twelve months. It is covered at no cost to you.",
      "We review your medication list for interactions, screen for cognitive change and fall risk, update your screening schedule and write a personalized prevention plan you can keep. If something needs hands-on evaluation, we schedule a separate problem visit.",
    ],
    whatToExpect: [
      {
        title: "Questionnaire",
        body: "A health risk assessment before the visit, completed on paper or in the portal.",
      },
      {
        title: "The visit",
        body: "About forty minutes covering medications, memory, mood, falls, advance care planning and screenings.",
      },
      {
        title: "The plan",
        body: "A printed personalized prevention plan, with referrals and a recall schedule.",
      },
    ],
    conditions: [
      "Annual wellness planning",
      "Medication review",
      "Cognitive screening",
      "Fall risk assessment",
      "Advance care planning",
      "Immunization planning",
      "Screening schedule updates",
      "Caregiver coordination",
    ],
    preparation: [
      "Bring every medication bottle, including supplements.",
      "Bring your Medicare card and a photo ID.",
      "Complete the health risk questionnaire if it was mailed to you.",
      "Bring the name of anyone you want involved in care decisions.",
    ],
    insuranceNote:
      "Covered once every twelve months with no copay for Medicare Part B patients. A physical or problem visit on the same day is billed separately and may carry a cost share.",
    relatedDoctors: ["anita-rao", "james-kim", "marcus-webb"],
    faqs: [
      {
        question: "Is this the same as a physical?",
        answer:
          "No. The wellness visit is a prevention planning conversation with no hands-on exam. Many patients alternate it with a physical.",
      },
      {
        question: "How often can I have one?",
        answer:
          "Once every twelve months. After your first year on Medicare you are eligible for the Annual Wellness Visit.",
      },
      {
        question: "Does it cost anything?",
        answer:
          "Not for the wellness visit itself under Part B. Any additional problem or lab is billed separately.",
      },
    ],
    duration: "40 minutes",
    icon: "ShieldCheck",
    featured: false,
  },
  {
    slug: "minor-procedures",
    name: "Minor Procedures",
    shortName: "Minor procedures",
    categories: ["Same-day"],
    tagline: "Small procedures, done in-house, with a familiar team.",
    summary:
      "Skin tag and mole removal, wart treatment, stitches, abscess drainage, joint injections and ear wax removal.",
    overview: [
      "Many small procedures do not need a specialist referral or a surgery center. We handle skin tag and mole removal, wart cryotherapy, simple lacerations, abscess drainage, ingrown toenails, joint and trigger point injections, and ear wax removal in the clinic.",
      "Every lesion we remove is sent for pathology unless you decline, and we call with results rather than leaving you to check a portal. If something needs a dermatologist or surgeon, we refer directly with photos and notes.",
    ],
    whatToExpect: [
      {
        title: "Assessment",
        body: "A short visit to confirm the procedure is appropriate in primary care and to review consent and cost.",
      },
      {
        title: "The procedure",
        body: "Most take fifteen to thirty minutes under local anesthetic. You can drive yourself home.",
      },
      {
        title: "Aftercare",
        body: "Written wound care instructions, a follow-up check if needed, and a call with pathology results.",
      },
    ],
    conditions: [
      "Skin tags",
      "Moles needing removal",
      "Warts",
      "Simple lacerations",
      "Abscess drainage",
      "Ingrown toenails",
      "Joint injections",
      "Ear wax removal",
    ],
    preparation: [
      "Tell us if you take blood thinners — we may adjust timing with your prescriber.",
      "Eat normally before a local procedure.",
      "Wear loose clothing that gives access to the area.",
      "Arrange a ride only if you are having sedation, which we do not offer on site.",
    ],
    insuranceNote:
      "Procedures are billed by type. Cosmetic removal of a benign lesion is usually not covered; medically necessary removal generally is. We quote before we start.",
    relatedDoctors: ["marcus-webb", "priya-shah"],
    faqs: [
      {
        question: "Will it hurt?",
        answer:
          "The numbing injection stings for a few seconds, then the area is numb. Most patients describe the procedure itself as pressure rather than pain.",
      },
      {
        question: "Will I have a scar?",
        answer:
          "Any removal leaves some mark. We use the closure technique that gives the best cosmetic result for the location and tell you what to expect.",
      },
      {
        question: "Is pathology included?",
        answer:
          "The lab fee is billed separately by the pathologist. We tell you the likely cost before sending tissue.",
      },
    ],
    duration: "20–30 minutes",
    icon: "Scissors",
    featured: false,
  },
  {
    slug: "sports-school-physicals",
    name: "Sports & School Physicals",
    shortName: "Sports physicals",
    categories: ["Preventive"],
    tagline: "Cleared for the season, without a two-week wait.",
    summary:
      "Texas UIL and school physicals with the required forms completed on site. $45 self-pay, walk-ins welcome in August.",
    overview: [
      "Sports and school physicals confirm that a student is safe to participate — a focused exam covering heart, lungs, joints, vision and a review of prior injuries and family cardiac history.",
      "We complete the Texas UIL Pre-Participation Physical Evaluation form on site and give you a copy before you leave. If the exam raises something that needs a closer look, we say so directly and help with the next step.",
    ],
    whatToExpect: [
      {
        title: "Bring the form",
        body: "Download the UIL form or bring the one from your school. Parent or guardian must sign for minors.",
      },
      {
        title: "The exam",
        body: "About twenty minutes: height, weight, vision, blood pressure, heart and lung sounds, and a joint and flexibility screen.",
      },
      {
        title: "Clearance",
        body: "The completed form is handed to you at the desk, and a copy is filed in the chart.",
      },
    ],
    conditions: [
      "UIL participation physicals",
      "School entry physicals",
      "Camp and summer program forms",
      "Vision screening",
      "Scoliosis screening",
      "Concussion history review",
      "Asthma action plan updates",
      "Immunization review",
    ],
    preparation: [
      "Bring the school or UIL form, pre-filled with the student's section.",
      "A parent or guardian must accompany anyone under 18.",
      "Bring glasses or contacts if the student wears them.",
      "List any prior injuries, surgeries or heart conditions in the family.",
    ],
    insuranceNote:
      "Many plans do not cover sports physicals. Our self-pay price is $45 and is collected at the visit; insurance is not billed.",
    relatedDoctors: ["marcus-webb", "priya-shah"],
    faqs: [
      {
        question: "Do I need an appointment?",
        answer:
          "Appointments are recommended, but we take walk-ins during August and on Saturday mornings.",
      },
      {
        question: "Can you fill out the school's form?",
        answer:
          "Yes. Bring the form with the student and guardian sections completed and we will finish the clinician portion.",
      },
      {
        question: "What if something abnormal is found?",
        answer:
          "We explain what we found, whether clearance should wait, and what the next step is — usually a follow-up or a cardiology referral.",
      },
    ],
    duration: "20 minutes",
    icon: "ClipboardCheck",
    featured: false,
  },
];

export const serviceCategories: Array<{ value: ServiceCategory | "All"; label: string }> =
  [
    { value: "All", label: "All services" },
    { value: "Preventive", label: "Preventive" },
    { value: "Chronic", label: "Chronic care" },
    { value: "Women", label: "Women's health" },
    { value: "Same-day", label: "Same-day" },
    { value: "Virtual", label: "Virtual" },
  ];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export const featuredServices = services.filter((service) => service.featured);
