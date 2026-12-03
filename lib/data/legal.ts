import type { LegalPage } from "@/lib/api/types";

/**
 * TODO(legal): every page below is placeholder text written for layout only.
 * A licensed attorney and the practice's Privacy Officer must review and replace
 * this content before the site is published.
 */
export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    updated: "October 1, 2026",
    intro:
      "This Privacy Policy describes how Northfield Family Medicine handles information collected through this website. It is not the Notice of Privacy Practices for protected health information — that is a separate document.",
    sections: [
      {
        heading: "Information we collect",
        paragraphs: [
          "We collect the information you choose to submit through our forms: your name, contact details, the reason for your request and the content of your message. Website analytics may record pages viewed, device type and approximate location, but not the contents of any form field.",
          "Appointment requests submitted through this site are transmitted to our scheduling system. Clinical records are created only after you become a patient and are maintained in our electronic health record.",
        ],
      },
      {
        heading: "How we use information",
        paragraphs: [
          "We use website information to respond to your request, schedule care, verify insurance and improve the site. We do not sell personal information, and we do not use it for advertising profiles.",
        ],
      },
      {
        heading: "Cookies and local storage",
        paragraphs: [
          "The site stores small preferences in your browser, such as whether you dismissed an announcement banner. We do not store dates of birth, insurance member numbers or clinical details in browser storage.",
        ],
      },
      {
        heading: "Sharing",
        paragraphs: [
          "We share information with service providers who help us operate the practice — scheduling, communications and billing vendors — under written agreements that limit their use of it. We disclose information when required by law, including public health reporting and response to valid legal process.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          "You may request access to, correction of, or deletion of website information by contacting us at care@northfieldfamilymed.example. Requests about medical records are handled under our Notice of Privacy Practices.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use encryption in transit, access controls and audit logging. No system is perfectly secure; if you are concerned about sending sensitive information through a web form, call the clinic instead.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Northfield Family Medicine, 4410 N Lamar Blvd, Suite 200, Austin, TX 78756. Phone (512) 555-0142. Email care@northfieldfamilymed.example.",
        ],
      },
    ],
  },
  {
    slug: "hipaa-notice",
    title: "Notice of Privacy Practices",
    updated: "October 1, 2026",
    intro:
      "This notice describes how medical information about you may be used and disclosed, and how you can get access to that information. Please review it carefully. This is placeholder text for a demonstration site.",
    sections: [
      {
        heading: "Our pledge",
        paragraphs: [
          "Northfield Family Medicine is committed to protecting the privacy of your health information. We are required by law to maintain the privacy and security of your protected health information, to give you this notice of our legal duties and privacy practices, and to follow the terms of the notice currently in effect.",
        ],
      },
      {
        heading: "How we may use and disclose your health information",
        paragraphs: [
          "We may use and disclose your health information for treatment, payment and health care operations without your written authorization.",
        ],
        list: [
          "Treatment: sharing information with specialists, labs, imaging centers and pharmacists involved in your care.",
          "Payment: submitting claims to your insurer and verifying eligibility and benefits.",
          "Health care operations: quality review, staff training, care coordination and business planning.",
          "Appointment reminders and treatment alternatives, including by phone, text or portal message.",
        ],
      },
      {
        heading: "Uses and disclosures that require your authorization",
        paragraphs: [
          "We will not use or disclose psychotherapy notes, sell your information, or use it for marketing without your written authorization. You may revoke an authorization at any time in writing, except to the extent we have already acted on it.",
        ],
      },
      {
        heading: "Uses and disclosures permitted without authorization",
        paragraphs: [
          "We may disclose information when required or permitted by law, including for public health activities, reporting suspected abuse or neglect, responding to court orders, organ donation, research with an approved protocol, and to avert a serious threat to health or safety. We may also disclose information to a family member or friend involved in your care, unless you object.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: ["You have the following rights regarding your health information."],
        list: [
          "Get a copy of your paper or electronic medical record, with limited exceptions.",
          "Correct paper or electronic records you believe are incorrect or incomplete.",
          "Request confidential communications by a specific phone number or address.",
          "Ask us to limit what we use or share, though we are not required to agree.",
          "Get a list of those with whom we have shared your information.",
          "Get a copy of this notice, and choose someone to act on your behalf.",
          "File a complaint if you believe your privacy rights have been violated.",
        ],
      },
      {
        heading: "Our responsibilities",
        paragraphs: [
          "We are required by law to maintain the privacy and security of your protected health information, to notify you promptly if a breach occurs that may have compromised it, and to follow the duties and privacy practices described in this notice.",
        ],
      },
      {
        heading: "Changes to this notice",
        paragraphs: [
          "We may change this notice, and the changes will apply to all information we have about you. The new notice will be available on request and posted here.",
        ],
      },
      {
        heading: "Complaints",
        paragraphs: [
          "If you believe your privacy rights have been violated, you may file a complaint with us by contacting our Privacy Officer at (512) 555-0142, or with the Office for Civil Rights, U.S. Department of Health and Human Services. We will not retaliate against you for filing a complaint.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Use",
    updated: "October 1, 2026",
    intro:
      "By using this website you agree to these terms. This site is a demonstration and does not provide medical care.",
    sections: [
      {
        heading: "Not medical advice",
        paragraphs: [
          "The content on this site is for general information. It is not a diagnosis, a treatment plan or a substitute for advice from a licensed clinician who knows your history. If you have a medical concern, book a visit.",
        ],
      },
      {
        heading: "Emergencies",
        paragraphs: [
          "This site is not monitored for emergencies. If you are experiencing chest pain, difficulty breathing, severe bleeding, stroke symptoms or another emergency, call 911 immediately.",
        ],
      },
      {
        heading: "Appointments and scheduling",
        paragraphs: [
          "An online booking is a request for a time slot and is confirmed only after you receive a confirmation with a reference number. We may reschedule for clinical urgency or clinician availability, and we will contact you first.",
        ],
      },
      {
        heading: "Accuracy of information",
        paragraphs: [
          "Plan participation, pricing and hours change. While we try to keep this site current, the information presented here is not a guarantee of coverage. Insurance eligibility is verified before your visit.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not attempt to access another person's information, interfere with the operation of the site, or submit false information through any form. We may restrict access for misuse.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "Text, design and marks on this site belong to Northfield Family Medicine unless otherwise noted. You may print or share pages for personal, non-commercial use.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent permitted by law, we are not liable for damages arising from your use of this website. Nothing here limits liability that cannot be limited under Texas law.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          "These terms are governed by the laws of the State of Texas. Questions may be sent to care@northfieldfamilymed.example.",
        ],
      },
    ],
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    updated: "October 1, 2026",
    intro:
      "We want every patient to be able to use this website and to receive care in a way that works for them. This statement describes our approach and how to get help.",
    sections: [
      {
        heading: "Our standard",
        paragraphs: [
          "We aim to conform to WCAG 2.1 Level AA. That includes semantic structure, keyboard access to every control, visible focus indicators, sufficient color contrast, text alternatives for images, and respect for the operating system's reduced-motion setting.",
        ],
      },
      {
        heading: "Known limitations",
        paragraphs: [
          "Some older documents on this site are PDFs that may not be fully tagged. We are converting them and will provide an accessible version on request in the meantime. The third-party patient portal and billing portal have their own accessibility programs.",
        ],
      },
      {
        heading: "In-person accessibility",
        paragraphs: [
          "The clinic has a step-free entrance on the north side, automatic doors, an elevator to the second floor, accessible exam rooms and restrooms, and accessible parking by the north elevator. Service animals are welcome.",
        ],
      },
      {
        heading: "Interpreter services",
        paragraphs: [
          "Professional interpreters, including American Sign Language, are available at no cost for any appointment. Tell us when you book, or call the front desk and we will arrange it.",
        ],
      },
      {
        heading: "Feedback",
        paragraphs: [
          "If you encounter a barrier on this site or in our clinic, please call (512) 555-0142 or email care@northfieldfamilymed.example. We aim to respond within two business days and to provide the information you need in an alternative format.",
        ],
      },
    ],
  },
  {
    slug: "nondiscrimination",
    title: "Nondiscrimination Notice",
    updated: "October 1, 2026",
    intro:
      "Northfield Family Medicine complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability, or sex.",
    sections: [
      {
        heading: "Our commitment",
        paragraphs: [
          "We do not exclude people or treat them differently because of race, color, national origin, ethnicity, age, disability, sex, sexual orientation, gender identity, religion, or source of payment. This applies to all services, including scheduling, intake, examination and discharge.",
        ],
      },
      {
        heading: "Language assistance",
        paragraphs: [
          "We provide free aids and services to people with disabilities to communicate effectively with us, and free language services to people whose primary language is not English. These include qualified sign language interpreters, written information in other formats, and translated documents.",
        ],
        list: [
          "Interpreters are available at no cost for in-person and video visits.",
          "Printed materials are available in Spanish on request.",
          "Large-print and screen-reader-friendly versions of forms are available.",
        ],
      },
      {
        heading: "Section 1557",
        paragraphs: [
          "This notice is provided pursuant to Section 1557 of the Affordable Care Act. Northfield Family Medicine does not discriminate on the basis of sex, including pregnancy, sexual orientation or gender identity, in the provision of health programs and activities.",
        ],
      },
      {
        heading: "Filing a grievance",
        paragraphs: [
          "If you believe we have failed to provide these services or discriminated in another way, you can file a grievance with our Patient Relations office at (512) 555-0142 or care@northfieldfamilymed.example. You may also file a civil rights complaint with the U.S. Department of Health and Human Services, Office for Civil Rights, at 1-800-368-1019, 1-800-537-7697 (TDD), or online at ocrportal.hhs.gov.",
        ],
      },
      {
        heading: "No retaliation",
        paragraphs: [
          "We will not retaliate against any person who files a grievance or cooperates in an investigation.",
        ],
      },
    ],
  },
];

export function getLegalPage(slug: string): LegalPage | undefined {
  return legalPages.find((page) => page.slug === slug);
}
