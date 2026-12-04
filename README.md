# Northfield Family Medicine

A complete, frontend-finished, backend-ready website for a fictional US primary care
clinic in North Austin, Texas.

> **Demo content.** Not a real medical practice. All names, reviews, prices, phone
> numbers (555 range) and legal text are placeholders. See `TODO` markers below.

---

## Design system — “Emerald Care”

The public site now leads with a deep forest stage, mint light and a single ECG
pulse. The dashboard keeps its layout and shares the same colour tokens.

- **Palette:** forest `#0A241D`, deep emerald `#0F3A2E`, glass panel `#123F33`
  at 70%, mint `#5EE6A0`, cream `#F5F1E8`, ink on cream `#0E2A22`, muted text
  `rgba(255,255,255,0.72)`.
- **Type:** Instrument Serif (headings, regular + italic) and Manrope
  (UI/body), with JetBrains Mono for readouts and eyebrows.
- **Shape:** `rounded-2xl` glass panels, pill buttons, soft shadows and SVG
  wave dividers between dark and cream sections.
- **Tokens** live in `tailwind.config.ts` and `app/globals.css` (`.glass`,
  `.on-dark`, `.mint-glow`, `.grid-paper-dark`). The `cn()` helper extends
  tailwind-merge with every custom font size so `text-display-xl` + `text-ink`
  never cancels the size.
- **Images:** `public/images/` with sources and licences in
  `public/images/CREDITS.md`; the hero is the only `priority` image and every
  photo has a blur placeholder.
- **Motion:** GSAP + ScrollTrigger + Lenis, transform/opacity only, cleaned up
  with `gsap.context`/`useGSAP`. Every timeline has a `prefers-reduced-motion`
  path, and route changes use a 350ms forest curtain.

### Verification

```bash
npm run build
npx tsc --noEmit
npm test
npm run e2e          # includes e2e/design.spec.ts: 26 public + 14 dashboard pages,
                     # 1440px and 390px, console errors, overflow, h1 size
```

Screenshots from the visual pass live in `docs/screenshots/`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the build
npm run lint
```

Requires Node 18.17+ (built and tested on Node 24).

## Staff console and agents (demo)

On top of the marketing site there is a working clinic operations demo: five
agents find gaps in the schedule, the patient journey, no-shows, billing and the
owner's morning numbers; anything that leaves the clinic waits in an approvals
inbox for a person.

```bash
cp .env.example .env.local   # defaults run on the JSON store, no keys needed
npm run seed:demo            # fake clinic: 300 patients, 90 days of history
npm run dev
```

Open `/login` and pick a role (one click, no password):

| Role       | Email                          | Password              |
| ---------- | ------------------------------ | --------------------- |
| Owner      | `owner@northfield.example`     | `demo-owner-2026`     |
| Clinician  | `clinician@northfield.example` | `demo-clinician-2026` |
| Front desk | `frontdesk@northfield.example` | `demo-frontdesk-2026` |
| Billing    | `billing@northfield.example`   | `demo-billing-2026`   |

- `/dashboard` — today, plus **Run agents** and the simulated clinic clock.
- `/dashboard/approvals` — approve / edit then approve / reject; `J` `K` `A` `E` `R`.
- `/dashboard/appointments`, `/dashboard/journeys`, `/dashboard/no-shows`,
  `/dashboard/revenue`, `/dashboard/summary`, `/dashboard/outbox`,
  `/dashboard/agents`, `/dashboard/templates`, `/dashboard/rules`,
  `/dashboard/audit`, `/dashboard/settings`, `/dashboard/patients`.
- `/platform` — the public sales section: Problem → What it does → How it works →
  Demo → Pricing, plus `/platform/security` and `/platform/book-demo`.

Switches and scripts:

- `DATA_SOURCE=mock` (default, JSON file at `.data/demo-db.json`) or `supabase`
  (apply `supabase/migrations/*.sql` and set the Supabase env vars).
- `AI_PROVIDER=template` (default, free) or `anthropic`.
- `DEMO_MODE=true`; production builds also need `ALLOW_DEMO_IN_PROD=true` or the
  app refuses to boot. Never use that flag with real patient data.
- `npm test` — 72 Vitest cases; `npm run e2e` — one Playwright approval flow;
  `npm run reset:demo` — wipe and reseed; `npm run seed:demo` — reseed.

Docs: `docs/SAFETY.md` (what agents may not do), `docs/DEMO_SCRIPT.md` (seven
minutes), `docs/AGENTS_PLAN.md` (architecture), `docs/GO_LIVE.md` (production
checklist).

Free-tier reality: Vercel hobby is not for commercial use; Supabase free pauses
and has no PITR; Inngest free is 50k steps/month; Anthropic is pay-per-use and
optional here. Nothing in this demo is HIPAA compliant as shipped.

## Routes

| Route                                                                         | What it does                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                           | Hero with live pulse canvas + readouts, trust bar, visit timeline, services rail, new-patient tilt card, doctor list, stats, insurance marquee, testimonials, FAQ, map, booking widget, final CTA |
| `/services`                                                                   | Spotlight grid of 12 services with category filters                                                                                                                                               |
| `/services/[slug]`                                                            | Overview, what to expect, conditions, preparation, insurance note, FAQs, related clinicians                                                                                                       |
| `/doctors`                                                                    | Filterable directory (specialty, language, accepting new patients, sort)                                                                                                                          |
| `/doctors/[slug]`                                                             | Portrait, credentials, bio, quote, interests, reviews, sample openings                                                                                                                            |
| `/book`                                                                       | Five-step booking flow, confirmation with reference, `.ics` download, cancellation dialog                                                                                                         |
| `/new-patients`                                                               | First-visit expectations, downloadable PDFs, what to bring, insurance check                                                                                                                       |
| `/insurance-billing`                                                          | Plan search, insurance check, self-pay prices, billing FAQ, bill pay link                                                                                                                         |
| `/telehealth`                                                                 | How video visits work, requirements, suitable / unsuitable concerns                                                                                                                               |
| `/patient-portal`                                                             | Portal explainer and external login, refill and records request forms                                                                                                                             |
| `/about`                                                                      | Story, values, timeline 2008 → today, community work                                                                                                                                              |
| `/contact`                                                                    | Contact form, direct lines, hours with today highlighted, map, parking                                                                                                                            |
| `/resources`, `/resources/[slug]`                                             | Health journal index and article template                                                                                                                                                         |
| `/faq`                                                                        | Search + category tabs + accordion                                                                                                                                                                |
| `/careers`                                                                    | Two openings, benefits, application form                                                                                                                                                          |
| `/privacy`, `/hipaa-notice`, `/terms`, `/accessibility`, `/nondiscrimination` | Placeholder legal pages                                                                                                                                                                           |
| `/platform`, `/platform/agents`, `/platform/agents/[slug]`                    | Sales hub, agent index, five agent pages with interactive demos and pricing                                                                                                                       |
| `/platform/security`, `/platform/book-demo`                                   | Safety and data-handling page, book-a-demo form                                                                                                                                                   |
| `/login`, `/dashboard/**`                                                     | Staff sign-in and the sixteen-page demo console (fake data only)                                                                                                                                  |
| `not-found`                                                                   | Custom 404 with flatline animation                                                                                                                                                                |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`                             | SEO artifacts                                                                                                                                                                                     |
| `/api/*`                                                                      | Route handlers validating with zod and calling the mock API                                                                                                                                       |

## Where to edit content

Everything is centralised in `lib/data/`:

- `clinic.ts` — name, address, phone/fax/text, hours, rating, stats, visit steps,
  values, about timeline, announcement banner.
- `doctors.ts` — five clinicians, bios, credentials, reviews, availability.
- `services.ts` — twelve services with full detail pages.
- `insurance.ts` — plans, self-pay prices, billing FAQs.
- `faqs.ts`, `testimonials.ts`, `posts.ts`, `locations.ts`, `careers.ts`, `legal.ts`,
  `navigation.ts`.

UI components contain layout and labels only; no clinic copy is hardcoded in pages
beyond section headings.

## Connecting the real backend

The UI only imports `api` from `@/lib/api`.

1. `lib/api/client.ts` — the `ClinicApi` interface and `ApiError`. This is the contract.
2. `lib/api/mock.ts` — the current implementation (in-memory + `localStorage`,
   400–900 ms latency, occasional simulated failures).
3. `lib/api/index.ts` — **swap the export here** to your real implementation.
4. `lib/api/types.ts` — domain types shared with the API.
5. `app/api/**/route.ts` — Next route handlers that validate with the zod schemas in
   `lib/schemas.ts`. Replace the `mockApi` calls with the EHR/scheduling client.

Suggested integrations (all marked in code):

- Scheduling / EHR: Athena, DrChrono or NextGen.
- Transactional email: any HIPAA-eligible provider with a BAA.
- Insurance eligibility: Availity / clearinghouse.
- Billing portal: the practice's existing payment processor.

**Privacy:** dates of birth, member IDs and clinical notes are never written to
`localStorage`. The mock keeps them in memory and the forms hold them in component
state. A real backend must use HIPAA-compliant encrypted storage with audit logging.
Never log request bodies.

## Motion

Ten reusable animations, all in `components/motion` and `components/ui`:

1. `ui/MagneticButton.tsx` — quickTo + elastic pull on primary CTAs.
2. `ui/SpotlightGrid.tsx` — cursor-tracked glow on the dark services and insurance grids.
3. `ui/TiltCard.tsx` — ±7° tilt, glare, `translateZ(40px)` on doctor cards and the offer card.
4. `motion/Reveal.tsx` — 40px rise, opacity 0.15 → 1, `expo.out`, once at `top 88%`.
5. `motion/StickyHeader.tsx` — 96 → 68px, blur, hide-on-scroll, live open status, mega menus.
6. Hover feedback — `.link-draw`, `.btn-wipe`, doctor row slide, accent focus rings.
7. `motion/StickyHeader.tsx` (NavDropdown) + mobile menu — clip-path wipe, 60ms stagger, keyboard support.
8. `motion/CustomCursor.tsx` — 8px dot, 36px lagging ring, labels, native cursor on inputs.
9. `motion/SmoothScroll.tsx` — Lenis 1.15 synced to the GSAP ticker and ScrollTrigger.
10. `motion/BackToTop.tsx` — appears at 1.5 viewports, SVG progress ring.

Page-specific: `sections/Hero.tsx` + `motion/PulseCanvas.tsx` (signature canvas),
`sections/VisitTimeline.tsx` (pinned 1600px, self-drawing path, riding dot),
`sections/ServicesRail.tsx` (pinned horizontal rail), `sections/DoctorList.tsx`
(cursor-following portrait), `sections/InsuranceMarquee.tsx` (velocity-reactive),
`sections/Stats.tsx` (counters), `sections/CTA.tsx` (tracking tightens).

All motion: `prefers-reduced-motion` disables Lenis, pinning, the cursor and reveals;
only `transform`/`opacity` animate; no CSS `opacity: 0` fallbacks, so content is
readable without JavaScript.

## Accessibility

- Skip link, semantic landmarks, one `h1` per page, labelled inputs.
- Full keyboard support: mega menus (arrows, Escape, Tab), accordions, tabs, dialog
  focus trap, slot pickers as buttons with `aria-pressed`.
- `aria-live` on form results and availability counts; visible focus rings in amber.
- Verified contrast for body text on bone/paper backgrounds; 44px minimum targets.

## TODOs left in the code

Search the repo for these markers:

- `TODO(backend):` — scheduling/EHR, email, eligibility, HR, PHI storage, live
  availability on doctor profiles.
- `TODO(content):` — photography, plan list, prices, forms, reviews, credentials.
- `TODO(legal):` — every legal page (Privacy, HIPAA, Terms, Accessibility,
  Nondiscrimination) is placeholder text requiring attorney and Privacy Officer review.
- `robots.ts` — the demo should likely be `noindex` before any public launch.

## Notes

- `scripts/make-forms.mjs` generates the three placeholder PDFs in `public/forms/`
  with no dependencies. Re-run it after editing the form layouts.
- Fonts load through `next/font` with `display: swap`.
- Images: portraits are generated initials-on-tint placeholders (`ui/Portrait.tsx`)
  until real photography arrives. The map is a hand-drawn SVG, not a tile provider.
