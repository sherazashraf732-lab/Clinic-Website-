export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  items: NavLink[];
}

export interface NavItem {
  label: string;
  href: string;
  groups?: NavGroup[];
  footer?: { label: string; href: string };
}

export const mainNav: NavItem[] = [
  {
    label: "Services",
    href: "/services",
    groups: [
      {
        title: "Everyday care",
        items: [
          {
            label: "Annual physicals",
            href: "/services/annual-physicals",
            description: "One thorough visit a year, with labs",
          },
          {
            label: "Same-day sick visits",
            href: "/services/same-day-sick-visits",
            description: "Slots held open every weekday",
          },
          {
            label: "Telehealth",
            href: "/services/telehealth",
            description: "Video visits in the browser",
          },
          {
            label: "Minor procedures",
            href: "/services/minor-procedures",
            description: "Stitches, skin, joints, in house",
          },
        ],
      },
      {
        title: "Ongoing care",
        items: [
          {
            label: "Chronic disease management",
            href: "/services/chronic-disease-management",
            description: "Diabetes, blood pressure, thyroid",
          },
          {
            label: "Women's health",
            href: "/services/womens-health",
            description: "Care across the whole arc",
          },
          {
            label: "Weight management",
            href: "/services/weight-management",
            description: "A clinical plan, reviewed quarterly",
          },
          {
            label: "Mental health screening",
            href: "/services/mental-health-screening",
            description: "A first conversation, privately",
          },
        ],
      },
      {
        title: "Prevention",
        items: [
          {
            label: "Lab & imaging",
            href: "/services/lab-imaging",
            description: "On site, results in ~48 hours",
          },
          {
            label: "Vaccinations & travel",
            href: "/services/vaccinations-travel-medicine",
            description: "Routine shots and trip planning",
          },
          {
            label: "Medicare wellness visits",
            href: "/services/medicare-annual-wellness",
            description: "The yearly prevention plan",
          },
          {
            label: "Sports & school physicals",
            href: "/services/sports-school-physicals",
            description: "Forms completed at the visit",
          },
        ],
      },
    ],
    footer: { label: "All services", href: "/services" },
  },
  { label: "Our doctors", href: "/doctors" },
  {
    label: "Patients",
    href: "/new-patients",
    groups: [
      {
        title: "Getting started",
        items: [
          {
            label: "New patients",
            href: "/new-patients",
            description: "What to expect at your first visit",
          },
          {
            label: "Insurance & billing",
            href: "/insurance-billing",
            description: "Plans, self-pay prices, bills",
          },
          {
            label: "Patient portal",
            href: "/patient-portal",
            description: "Records, refills and messages",
          },
          {
            label: "Book a visit",
            href: "/book",
            description: "Five steps, about a minute",
          },
        ],
      },
      {
        title: "Resources",
        items: [
          {
            label: "Health journal",
            href: "/resources",
            description: "Plain-language articles from our team",
          },
          {
            label: "Frequently asked questions",
            href: "/faq",
            description: "Insurance, refills, billing and more",
          },
          {
            label: "Telehealth",
            href: "/telehealth",
            description: "How video visits work",
          },
          {
            label: "Careers",
            href: "/careers",
            description: "Two openings, one front desk",
          },
        ],
      },
    ],
    footer: { label: "Patient information", href: "/new-patients" },
  },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerColumns: Array<{ title: string; links: NavLink[] }> = [
  {
    title: "Care",
    links: [
      { label: "All services", href: "/services" },
      { label: "Annual physicals", href: "/services/annual-physicals" },
      { label: "Same-day visits", href: "/services/same-day-sick-visits" },
      { label: "Telehealth", href: "/telehealth" },
      { label: "Our doctors", href: "/doctors" },
    ],
  },
  {
    title: "Patients",
    links: [
      { label: "Book a visit", href: "/book" },
      { label: "New patients", href: "/new-patients" },
      { label: "Insurance & billing", href: "/insurance-billing" },
      { label: "Patient portal", href: "/patient-portal" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Practice",
    links: [
      { label: "About Northfield", href: "/about" },
      { label: "Contact & directions", href: "/contact" },
      { label: "Health journal", href: "/resources" },
      { label: "Careers", href: "/careers" },
      { label: "For clinics: our AI agents", href: "/platform" },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "HIPAA notice", href: "/hipaa-notice" },
  { label: "Terms", href: "/terms" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Nondiscrimination", href: "/nondiscrimination" },
];
