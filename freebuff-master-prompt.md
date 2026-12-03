# MASTER PROMPT (Freebuff / DeepSeek): Northfield Family Medicine website (frontend complete, backend-ready)

You are a senior frontend engineer and motion designer working as a coding agent inside this project folder. Build a complete, production-quality, multi-page website for a US primary care clinic. Every page, link, button, form and interaction must work in the browser. The real backend comes later, so build a clean mock data and API layer that can be swapped for real endpoints without touching UI code.

**How to work (important for this agent):**

- Create and edit the files directly in the project. Do not paste whole files into the chat.
- If the folder is empty, scaffold with `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir=false --import-alias "@/*"`, then install `gsap @gsap/react lenis react-hook-form zod @hookform/resolvers lucide-react zustand`.
- Build in this order and finish each phase before starting the next:
  1. Design brief + tokens + fonts + layout shell (header, footer, mobile bar)
  2. The 10 animation components (section 3)
  3. Data files and mock API (sections 4 and 6)
  4. Home page, fully finished
  5. All other routes (section 5)
  6. Forms, booking flow, SEO, accessibility pass
  7. `npm run build`, fix every error, then `npm run dev` and check every route loads
- After each phase, write a one-line progress note in `PROGRESS.md` so the work can be resumed if the session stops. If you are interrupted, read `PROGRESS.md` first and continue from the next unfinished phase.
- Never leave a file half-written, and never use placeholders like "rest of the code here".
- Work through the whole build without stopping to ask questions. Where something is unspecified, make the most sensible choice for a premium US medical practice and leave a `// TODO(backend):` or `// TODO(content):` comment.

---

## 1. Tech stack (use exactly this)

- **Next.js 14+ (App Router) + TypeScript (strict)**
- **Tailwind CSS** with design tokens in `tailwind.config.ts` and CSS variables in `globals.css`
- **GSAP 3 + ScrollTrigger** for scroll and timeline animation (`@gsap/react` `useGSAP` hook, with cleanup on unmount)
- **Lenis** for smooth scrolling, synced to the GSAP ticker and ScrollTrigger
- **react-hook-form + zod** for every form, with shared schemas in `lib/schemas.ts`
- **next/font** for fonts, **next/image** for images, **lucide-react** for icons (no emoji anywhere in the UI)
- No UI kit templates (no shadcn default look, no Bootstrap). Every component is custom and styled from the tokens.

Folder structure:

```
app/                 routes (see section 5)
components/ui/       Button, MagneticButton, Card, SpotlightGrid, TiltCard, Input, Select, Dialog, Accordion, Tabs, Badge
components/motion/   Reveal, SmoothScroll, CustomCursor, BackToTop, StickyHeader, Marquee, SplitText
components/sections/ Hero, VisitTimeline, ServicesRail, DoctorList, Stats, InsuranceMarquee, Testimonials, BookingWidget, FAQ, CTA, Footer
lib/data/            clinic.ts, doctors.ts, services.ts, insurance.ts, faqs.ts, testimonials.ts, posts.ts, locations.ts
lib/api/             client.ts (interface) + mock.ts (implementation) + types.ts
lib/schemas.ts       zod schemas
app/api/*            Next.js route handlers that call lib/api (mock now, real later)
```

---

## 2. Design direction (you design it)

You are the designer. Create your own original visual identity for this clinic. Make it premium, calm, trustworthy and modern, and make it feel hand-crafted by a top design studio. The client has rejected designs that looked generic, template-like or "AI generated", so take one real creative risk and execute it with precision.

**Steps before you code:**

1. Pick one clear concept rooted in the world of medicine and care, for example a heart monitor, anatomy sketches, a calm breathing rhythm, a lab notebook, or something better of your own. Name it in a comment at the top of `globals.css`.
2. Define the tokens: 5 to 7 colors (one accent only, used with restraint), a characterful display font plus a readable body font plus an optional mono font for data (Google Fonts via next/font), a type scale, spacing, radius and shadow scales. Put them in `tailwind.config.ts` and as CSS variables.
3. Define one signature hero moment that only this clinic would have (e.g. a live animated canvas/WebGL element, a kinetic headline, an interactive object). It must load fast and degrade gracefully.
4. Use that concept consistently on every page (logo mark, icons, dividers, 404 page, loading states).

**Must avoid:** purple or blue-to-purple gradients, glassmorphism blobs, stock 3D shapes, emoji icons, identical rounded cards in a 3-column grid, everything centered, a cream background with a serif font and terracotta accent, near-black with a single neon accent, and stock photos of smiling doctors with stethoscopes.

**Must have:** strong typographic hierarchy (big confident headlines, comfortable body text around 65 characters per line), asymmetric editorial layouts, generous white space, real clinic content (no lorem ipsum), and a palette that feels like healthcare without being clinical-cold. Portrait placeholders are generated (initials on a tinted shape in your palette) until real photos arrive: `// TODO(content): replace with real photography`.

Before writing code, output a short design brief (concept name, palette with hex values, fonts, the signature hero moment, and how each of the 10 animations below fits the concept). Then build exactly to that brief.

---

## 3. The 10 required animations (implement all of them, as reusable components)

1. **Magnetic button** (`MagneticButton`). On pointer move within the button bounds plus a 40px radius, translate toward the cursor (x × 0.3, y × 0.4) with `gsap.quickTo` and `elastic.out(1, 0.4)`. Spring back on leave. Use it on every primary CTA ("Book a visit", "See open times", "Hold this time"). Disable on touch devices.
2. **Spotlight / glow cards** (`SpotlightGrid`). Use it on the dark Services grid and the Insurance grid. A radial gradient follows the cursor across the whole grid (CSS vars `--mx` and `--my` set on pointermove), and each card border lights up in the accent color where the light touches it (mask or border-image technique). Idle state has no glow.
3. **Tilt card** (`TiltCard`). Use it on doctor cards and the "New patient" offer card. Rotate X and Y between −7° and 7° from the cursor position, with `perspective: 1200px`, a glare highlight that follows the cursor, inner content lifted with `translateZ(40px)`, and smooth reset on leave. Disabled on touch.
4. **Scroll fade-in reveal** (`Reveal`). Sections and headings rise 40px and fade from 0.15 to 1 opacity with `expo.out` over 1.2s, triggered once at `top 88%`. Never replay, never animate every paragraph separately, and content must be readable if JavaScript fails (no `opacity: 0` in CSS).
5. **Sticky shrinking header** (`StickyHeader`). Fixed at the top. At scroll > 20px it gets a blurred background in the page color and a bottom hairline, and its height shrinks from 96px to 68px. It hides on scroll down after 400px and reappears on scroll up. The "Book a visit" button stays visible in it, and it shows a live "Open now · until 6:00 PM" or "Closed · book online 24/7" status with a pulsing green dot, computed from the clinic hours in the visitor's local time.
6. **Hover feedback everywhere.** Links get an underline that draws from the left. Buttons get a fill that wipes up from the bottom with an arrow nudging 4px right. Doctor rows slide the name 16px and turn it the accent color. Every interactive element has a visible `:focus-visible` ring in the accent color.
7. **Animated dropdown menus.** The desktop nav has "Services" and "Patients" mega-dropdowns that open on hover and focus with a clip-path wipe plus staggered items (60ms). They close on Escape and outside click, with full keyboard support (arrow keys, Tab, `aria-expanded`). On mobile, a full-screen menu with a staggered link reveal and a body scroll lock.
8. **Custom cursor** (`CustomCursor`, desktop and fine pointer only). An 8px dot in the text color plus a 36px outline ring that lags behind (`quickTo`, 0.35s). Over links and buttons the ring grows to 64px and fills the accent color at 15% opacity. Over the hero signature element it shows a short label, over images it shows "View". Keep the native cursor on form inputs. Hidden under `prefers-reduced-motion`.
9. **Smooth scrolling** (`SmoothScroll` provider). Lenis with `duration: 1.15`, connected to `ScrollTrigger.update` and the GSAP ticker. All in-page anchor links scroll through Lenis with a header offset. Disabled under `prefers-reduced-motion`.
10. **Back to top button** (`BackToTop`). Appears after 1.5 viewport heights with a scale-and-fade, bottom-right inside the safe areas. It shows a circular scroll-progress ring drawn with an SVG stroke-dashoffset, and clicking it scrolls to the top with Lenis.

**Also build these page-specific motions:**

- Hero intro: headline lines rise from masks (`yPercent: 110`, stagger 0.1), then the signature hero element and live readouts (next opening, lobby wait, rating) animate in.
- Visit timeline: section pinned on desktop for 1600px of scroll. An SVG path in your concept's style draws itself (stroke-dashoffset scrubbed), a dot rides the line, and each of the 4 steps lights up as its beat is drawn. On mobile it is not pinned, just scrubbed.
- Services rail: a contrasting section pinned on desktop while the cards move horizontally with scroll. On mobile, a vertical stack.
- Doctor list: a portrait follows the cursor while you hover a row (desktop).
- Insurance marquee: an infinite strip of plan names whose speed and skew react to scroll velocity.
- Counters: stats count up once on enter.
- Final CTA: a giant "Book a visit." whose letter-spacing tightens as you scroll into it.

**Motion rules:** Respect `prefers-reduced-motion` (no Lenis, no pinning, no cursor, instant reveals). Animate only `transform` and `opacity`, and keep 60fps. Kill all ScrollTriggers on route change. No layout shift. Use `gsap.matchMedia()` for desktop and mobile variants.

---

## 4. Clinic data (placeholder, fictional, centralised in `lib/data/`)

This is placeholder data for development. It is fictional and must be easy to replace. 555 numbers are reserved for fiction. Put a visible line in the footer: "Demo content. Not a real medical practice."

```ts
clinic = {
  name: "Northfield Family Medicine",
  tagline: "Medicine that keeps pace with you.",
  founded: 2008,
  specialty: "Family & Internal Medicine",
  address: {
    street: "4410 N Lamar Blvd, Suite 200",
    city: "Austin",
    state: "TX",
    zip: "78756",
  },
  phone: "(512) 555-0142",
  fax: "(512) 555-0143",
  textLine: "(512) 555-0144",
  email: "care@northfieldfamilymed.example",
  hours: { mon_fri: "7:30 AM – 6:00 PM", sat: "8:00 AM – 1:00 PM", sun: "Closed" },
  afterHours: "Nurse line 24/7 at (512) 555-0145. For emergencies call 911.",
  parking: "Free garage parking, level 2. Accessible entrance on the north side.",
  languages: ["English", "Spanish", "Hindi"],
  rating: { value: 4.9, count: 2140 },
  socials: { facebook: "#", instagram: "#", google: "#" },
};
```

**Doctors** (each gets a profile page): name, title, credentials, specialty, years in practice, education, residency, board certification, languages, a short bio, a "why I practice medicine" quote, special interests, next available slot, and whether they accept new patients.

- Dr. Anita Rao, MD: Internal Medicine, 14 yrs, UT Southwestern MD, Johns Hopkins residency, ABIM certified, English/Hindi
- Dr. Marcus Webb, DO: Family Medicine, 11 yrs, Texas College of Osteopathic Medicine, ABFM certified
- Dr. Lena Ortiz, MD: Women's Health and Family Medicine, 9 yrs, Baylor, English/Spanish
- Dr. James Kim, MD: Cardiometabolic and Internal Medicine, 16 yrs, ABIM certified
- Priya Shah, FNP-C: Nurse Practitioner, same-day and sick visits, 7 yrs

**Services** (each gets its own page with an overview, "what to expect", conditions treated, preparation, insurance note, related doctors, FAQs, and a CTA):
Annual Physicals & Preventive Care · Chronic Disease Management (diabetes, hypertension, cholesterol, thyroid, asthma) · Women's Health · Same-Day Sick Visits · Telehealth / Video Visits · On-site Lab & Imaging (blood work, EKG, X-ray) · Vaccinations & Travel Medicine · Mental Health Screening · Weight Management · Medicare Annual Wellness Visits · Minor Procedures (skin tags, stitches, joint injections) · Sports & School Physicals

**Insurance accepted:** Aetna, Blue Cross Blue Shield of Texas, Cigna, UnitedHealthcare, Humana, Medicare, Oscar, Ambetter, Tricare. Also a self-pay price list: new patient visit $185, follow-up $120, telehealth $85, sports physical $45. Mark all of these `// TODO(content): confirm`.

**Stats:** 18 years in North Austin · 40+ plans accepted · 92% seen within 15 minutes · 48h typical lab turnaround

**Visit steps (4):** Book online in about a minute → Seen within 15 minutes of check-in → Labs in your portal within 48 hours → A call back from your care team

**Also include:** 6 testimonials (first name and last initial, marked as placeholders), 12 FAQs (insurance, new patients, cancellations, refills, records, portal, telehealth, billing, after-hours, languages, accessibility, what to bring), and 4 health blog posts with full sample text (flu season, blood pressure basics, preparing for your physical, when to use telehealth vs urgent care).

---

## 5. Pages and routes (all fully built, none left empty)

| Route                                                                         | Content                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                           | Hero with your signature element and live readouts (next opening, wait time, rating) · trust bar (rating, years, plans) · visit timeline · services rail · "New patient? First visit is 40 minutes" tilt card · doctor list · stats · insurance marquee · testimonials · FAQ preview · location map block (static styled map image + "Get directions" link to Google Maps) · booking widget · footer |
| `/services`                                                                   | Spotlight grid of all services, filter chips (Preventive / Chronic / Women / Same-day / Virtual)                                                                                                                                                                                                                                                                                                     |
| `/services/[slug]`                                                            | Service detail template (see section 4)                                                                                                                                                                                                                                                                                                                                                              |
| `/doctors`                                                                    | Editorial list with filters (specialty, language, accepting new patients)                                                                                                                                                                                                                                                                                                                            |
| `/doctors/[slug]`                                                             | Profile: large portrait, credentials table, bio, interests, reviews, next slots, "Book with Dr. X"                                                                                                                                                                                                                                                                                                   |
| `/book`                                                                       | Multi-step booking: 1) reason for visit and new/returning 2) choose doctor or "first available" 3) date and time slot picker 4) patient details (name, DOB, phone, email, insurance carrier and member ID optional) 5) review and confirm → confirmation screen with a reference number, "Add to calendar" (.ics download) and what to bring                                                         |
| `/new-patients`                                                               | What to expect, forms to download (placeholder PDFs), what to bring, insurance check form                                                                                                                                                                                                                                                                                                            |
| `/insurance-billing`                                                          | Plans accepted (searchable), self-pay prices, billing FAQ, "Pay a bill" button (links to a placeholder portal)                                                                                                                                                                                                                                                                                       |
| `/telehealth`                                                                 | How video visits work, tech requirements, what can and can't be treated virtually, book a telehealth visit                                                                                                                                                                                                                                                                                           |
| `/patient-portal`                                                             | Explainer and a "Log in to portal" button to an external placeholder URL. Request records form, prescription refill request form                                                                                                                                                                                                                                                                     |
| `/about`                                                                      | Story, mission, values, timeline (2008 → today), team photo placeholder, community involvement                                                                                                                                                                                                                                                                                                       |
| `/contact`                                                                    | Contact form, phone/fax/text, hours table with today highlighted, map block, parking and accessibility info                                                                                                                                                                                                                                                                                          |
| `/resources` and `/resources/[slug]`                                          | Health blog list and article template, with reading time and related posts                                                                                                                                                                                                                                                                                                                           |
| `/faq`                                                                        | All FAQs with accordion, search box and category tabs                                                                                                                                                                                                                                                                                                                                                |
| `/careers`                                                                    | 2 sample openings with an application form                                                                                                                                                                                                                                                                                                                                                           |
| `/privacy`, `/hipaa-notice`, `/terms`, `/accessibility`, `/nondiscrimination` | Full placeholder legal text appropriate for a US clinic (HIPAA Notice of Privacy Practices, Section 1557 nondiscrimination notice), marked `TODO(legal): review`                                                                                                                                                                                                                                     |
| `not-found`                                                                   | Custom 404 with a playful animation in your concept, and links home                                                                                                                                                                                                                                                                                                                                  |

**Global:**

- Header: logo, nav with dropdowns, open status, phone (click to call), "Book a visit".
- Footer: address, hours, phone, nurse line, quick links, legal links, socials, newsletter signup, and the line "If this is a medical emergency, call 911."
- Mobile sticky bottom bar on small screens: Call · Book · Directions.
- Optional emergency/announcement banner (dismissible, remembered in localStorage), e.g. "Flu shots available, walk in Mon–Sat."

---

## 6. Every button and form must work now (mock backend)

`lib/api/client.ts` exports a typed interface. `lib/api/mock.ts` implements it with in-memory data plus `localStorage`, and simulates 400 to 900ms latency and occasional validation errors. UI code only imports from `lib/api`.

```ts
getAvailability(doctorId | "any", date) → TimeSlot[]
createAppointment(input) → { id, reference, ...}
cancelAppointment(reference)
submitContact(input) · submitRefillRequest(input) · submitRecordsRequest(input)
checkInsurance(carrier, memberId?) → { accepted: boolean, notes }
subscribeNewsletter(email) · submitApplication(input)
getDoctors(filters) · getServices(filter) · getPosts() · searchFAQ(q)
```

- Also create matching Next.js route handlers in `app/api/**/route.ts` (`/api/availability`, `/api/appointments`, `/api/contact`, `/api/refill`, `/api/records`, `/api/insurance-check`, `/api/newsletter`, `/api/careers`) that validate with the same zod schemas and call the mock. Mark each with `// TODO(backend): replace with real EHR/scheduling (e.g. Athena, DrChrono, NextGen) and email provider`.
- Every form shows inline validation, a loading state on the button, a success state (animated check plus a message) and an error state with a retry option.
- Phone and email links use `tel:` and `mailto:`. "Get directions" opens Google Maps in a new tab. "Add to calendar" downloads a real `.ics` file.
- The booking widget on the home page and the `/book` flow share the same state (Zustand or React context) so a slot picked on home carries over.
- **Privacy:** never log form data to the console, and never store DOB or insurance numbers in localStorage. Keep them in memory only and add a comment noting that HIPAA-compliant storage is required in the real backend.

---

## 7. Quality bar

- **Accessibility:** WCAG 2.1 AA. Semantic landmarks, a skip-to-content link, alt text, labelled inputs, 4.5:1 contrast, full keyboard navigation for dropdowns, dialogs, the slot picker and accordions, and `aria-live` for form results.
- **Responsive:** 360px, 768px, 1024px, 1440px and 1920px. No horizontal scroll at any width. Touch targets of at least 44px.
- **SEO:** per-page `metadata` (title, description, Open Graph), JSON-LD for `MedicalClinic`, `Physician` (per doctor), `MedicalProcedure`/`Service`, `FAQPage` and `BreadcrumbList`. Also `sitemap.ts`, `robots.ts`, canonical URLs and breadcrumbs on inner pages.
- **Performance:** Lighthouse 90+ on mobile. Lazy-load below-the-fold sections, `next/image` everywhere, fonts with `display: swap`, and GSAP registered once client-side.
- **Code:** strict TypeScript with no `any`, small components, all content in `lib/data` (no hardcoded copy inside components), ESLint and Prettier clean, and a `README.md` explaining how to run it, where to edit clinic data, and exactly which files to change when connecting the real backend.

---

## 8. Output

1. The complete project written to disk, with every file in full.
2. When finished, a short summary in chat confirming: all routes built, all 10 animations implemented (with file names), all forms wired to the mock API, the result of `npm run build`, and the list of `TODO(backend)`, `TODO(content)` and `TODO(legal)` items.
