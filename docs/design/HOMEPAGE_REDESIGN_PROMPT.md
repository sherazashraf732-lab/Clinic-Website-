# Homepage redesign: "Living Pulse"

Look at `docs/design/homepage-reference.png` first, at full size. Rebuild the homepage of this
Next.js 14 app to match it, with the motion below. The old motion (text rising, sections fading
up) felt flat. This page must feel alive: one green ECG pulse travels through it, lights things
up, and reacts to the cursor and the scroll.

## 1. Rules

- Read before editing: `app/(site)/page.tsx`, `app/(site)/layout.tsx`, `app/layout.tsx`,
  `app/globals.css`, `tailwind.config.ts`, `lib/gsap.ts`, `components/motion/*`,
  `components/sections/{Hero,BookingWidget,ServicesRail,Stats,TrustBar,Footer}.tsx`,
  `components/motion/StickyHeader.tsx`, `components/ui/{Button,MagneticButton,TiltCard,Logo}.tsx`.
- Use what is installed: GSAP + ScrollTrigger (import from `lib/gsap.ts`), Lenis, Tailwind, lucide.
  Add no packages. No three.js, no Framer Motion, no paid GSAP plugins.
- Reuse and extend existing components: `SmoothScroll`, `SplitText`, `PulseCanvas`,
  `MagneticButton`, `TiltCard`, `CustomCursor`. No parallel copies.
- Do not touch `app/(dashboard)`, `components/dashboard`, `app/api`, `lib/agents`, `lib/db`,
  `supabase`. Dashboard, login and inner pages use the same colour tokens, so **add** new tokens;
  do not change or delete `bone`, `pine`, `accent` and the rest. Amber stays out of the new homepage.
- Header and Footer are shared by every public page. Restyle them once and check inner pages,
  whose backgrounds are light: the header is transparent only over the homepage hero.
- Keep metadata, JSON-LD, skip link, mobile bar and the emergency/911 text.
- Do not commit or push.

## 2. Content: real data beats the mock-up

Bind to `lib/data/*`. Where the picture disagrees with the data, use the data:

| In the picture | Use instead |
| --- | --- |
| 15K+ patients | The site's own figure, "more than 12,000" -> `12K+` |
| 16+ years | Current year minus `clinic.founded` (2008) |
| 5 doctors, 4.9/5 | `doctors.length`, `clinic.rating.value` |
| Cardiology | `chronic-disease-management` (not a service we list as Cardiology) |
| Pulmonology | `same-day-sick-visits` |
| General Medicine | `annual-physicals` |
| Vaccinations | `vaccinations-travel-medicine` |
| Lab Services | `lab-imaging` |
| Dr. Michael Anderson | A clinician from `lib/data/doctors.ts`; the portrait must plausibly match. Invent nobody |
| "down 23%" lobby wait | Leave out. No data supports it |
| "Live" badge | Say "Today": these values are not a live feed |
| Dec 8 = Mon | Real upcoming days (the mock's weekdays are wrong for 2026) |

Play buttons: no video exists. Render them only when `public/media/care.mp4` exists (check on the
server); otherwise "Watch Our Care" becomes a "Meet our doctors" link to `/doctors`. Never a dead button.

## 3. Visual system

New Tailwind colours and matching CSS variables:

| Token | Hex | Use |
| --- | --- | --- |
| `forest-950` | `#04110D` | page dark base |
| `forest-900` | `#071C15` | dark panels |
| `forest-700` | `#0F3D2C` | gradients, borders |
| `pulse` | `#34E58B` | ECG line, glow, live dot |
| `mint` | `#86DCA5` | italic headline, selected day |
| `cream` | `#F8F3E8` | light section, primary button |

Glow: `0 0 12px rgb(52 229 139/.55), 0 0 40px rgb(52 229 139/.25)`.
Glass: `rgb(255 255 255/.07)` fill, `backdrop-filter: blur(18px) saturate(140%)`, 1px
`rgb(134 220 165/.25)` border, radius 20px. At most two blurred panels visible at once.

Fonts via `next/font/google`: **DM Serif Display** (regular + italic) for homepage headings, as a
new variable `--font-serif`. Keep Instrument Sans for body and JetBrains Mono for small labels.
Headline: `clamp(2.75rem, 5.6vw, 6rem)`, line-height 0.98. Body text at least 16px.

## 4. Layout

Reference is 16:9 at desktop. Build in this order:

1. **Header**: logo with ECG mark, Services / Our Doctors / Patients / About / Contact, phone,
   cream "Book a Visit" pill.
2. **Hero** (dark, `min-height: 100svh`): left: pill "Trusted Care Since 2008", headline
   "Your Health, / *Our Priority*" (second line mint italic), sub-line, two buttons. Centre: doctor
   and patient photo, fading into dark at its left edge. Right: glass booking card. ECG line
   behind the doctor. Fine green contour lines at the right edge.
3. **Stats bar**: rounded glass strip straddling the hero's bottom edge; four stats with dividers,
   then "Healthier Community. A Stronger Tomorrow." with a leaf.
4. **Services** (cream, curved SVG top and bottom): copy left, five image cards, counter `01 / 05`
   with up/down buttons right.
5. **Doctor quote + Clinic Readout** (dark, curved top): portrait, quote, glass readout with three
   values, glowing glass medical cross.
6. Then the existing sections, unchanged in content and in their current order: `VisitTimeline`,
   `NewPatientCard`, `DoctorList`, `InsuranceMarquee`, `Testimonials`, `FAQSection`,
   `LocationBlock`, `CTA`. Restyle with the new tokens so the page does not change identity
   halfway. Remove `TrustBar`, `Stats` and the lower `BookingWidget` from the page only
   (the hero now does their job); delete a file only if nothing else imports it.

Booking card: reuse `BookingWidget`'s logic (`api.getAvailability`, `useBookingStore`, routing to
`/book`). Extract it to one `useBookingWidget` hook rather than copying. Keep loading, empty
and error states. "Confirm Booking" holds the slot and goes to `/book`, so label it
"Continue Booking". Month, day strip and slots must really work.

Responsive: `>=1280` as pictured; `768-1279` booking card moves below the headline, cards scroll
sideways with snap; `<768` one column, photo under the text, 2x2 stats, swipeable cards.
No horizontal page scroll at 360px.

## 5. Motion

Easing: `expo.out` for entrances, `power3.inOut` for image wipes, `none` for scrubbed work.
Entrances 0.7-1.2s, hovers 0.2-0.35s. Only animate `transform`, `opacity`, `clip-path` and
`stroke-dashoffset`.

**M1. Opening sequence (once per session, at most 2.2s, no blocking loader)**
One GSAP timeline:
- 0.0s: an ECG line draws itself left to right across the dark hero, with a bright dot at its tip.
- 0.5s: when the tip reaches the middle spike, a soft radial glow pulses and the photo is revealed
  by a `clip-path` wipe spreading from that point, scaling 1.12 to 1.
- 0.7s: headline by line from masks; the "Our Priority" line gets a mint light sweep.
- 1.0s: pill, sub-line, buttons stagger 0.08s.
- 1.1s: booking card swings in (`rotateY: -14 -> 0, x: 60 -> 0`, perspective 1200) and its border
  is traced by light once; days and slots pop in, 0.03s stagger.
- 1.5s: stats bar rises and the numbers count up.
Headline and buttons must be in the server HTML and must not stay hidden if JS fails.

**M2. Living ECG (signature)**: extend `PulseCanvas`. Real P-QRS-T wave at 72 bpm, glowing tip,
trail that fades behind it. Amplitude rises as the cursor nears the line (max 1.6x). On every QRS
peak, the "Trusted Care" dot and logo mark beat together in sync (one shared clock, not separate timers).

**M3. Hero depth**: pointer parallax with `gsap.quickTo`: background 6px, photo 14px, ECG 22px,
booking card 10px the other way plus up to 4deg tilt. On scroll, scrub: photo scales to 1.08 and
moves down 12%, headline rises and fades, card lags slightly.

**M4. Booking card**: the selected-day highlight is one element that slides and stretches between
days (Flip-style, done with transforms). Changing day: old slots leave left, new ones enter right,
0.025s stagger. Selecting a slot: ripple from the click point, then the button fills with green
from the left. Success: a heartbeat line turns into a check mark.

**M5. Stats bar**: count-up; icons draw by stroke; a spark of light runs along the top border every
6s; leaf sways. Green dot rides the curved line by the leaf.

**M6. Curved section edges**: hero-to-cream and cream-to-dark curves are SVG paths whose control
points bend with scroll velocity and settle back elastically (clamp the bend). This is an
attribute change: update only while the curve is on screen.

**M7. Service cards**
- Entrance: deal out like cards from a stack behind the copy block (`x, rotate -8 -> 0`), 0.09s stagger.
- Hover/focus: hovered card lifts, 3D tilts to the pointer, neighbours move away 8px and dim to 0.8;
  a green glare follows the pointer; the image zooms 1.08; the arrow draws out.
- Each has its own micro-motion, on hover and for the active card: stethoscope: pulse ring from the
  chest piece; chronic care: heart beats and ECG redraws across it; sick visits: lungs scale
  1 to 1.04 like breathing, 4s; vaccinations: one droplet falls from the needle; lab: a scan line
  sweeps. Use overlays (SVG/CSS) on top of the photos.
- Counter buttons change the active card; digits roll like an odometer. Keyboard arrows work too.
  On desktop do not pin or hijack the scroll.

**M8. Doctor and quote**: portrait revealed by a curved `clip-path`, slow scale 1.1 to 1 on
scrub; quote reveals word by word with opacity 0.15 to 1 tied to scroll; signature draws by stroke.

**M9. Readout**: values roll up, dividers draw, "Today" dot shares the M2 clock, light travels the
panel border.

**M10. Glass cross**: build with CSS 3D (`preserve-3d`, layered translucent faces) and two SVG
orbit ellipses with travelling light dots. Slow Y rotation, reacts to the pointer, spins faster
briefly with scroll velocity. Pauses off screen.

**M11. Contour lines**: 18-24 thin paths drifting slowly in a single canvas; DPR capped at 1.5.

**M12. Everywhere**: magnetic primary buttons with an arrow that leaves right and re-enters left;
nav underline drawn as a tiny ECG blip on hover; header shrinks to dark glass on scroll; a thin
green scroll-progress line under the header. Existing lower sections: give each a different
entrance (timeline draws, doctor images wipe, testimonials slide by scroll), never the same
fade-up twice in a row.

## 6. Motion safety and performance

- `prefers-reduced-motion: reduce`: no parallax, loops, count-ups or opening sequence. Show the
  final state at once; a static ECG is drawn. Use `gsap.matchMedia()`.
- Touch/coarse pointer: no tilt, magnet, cursor effects; ECG at 30fps; orbit lights only.
- One `requestAnimationFrame` source: `gsap.ticker`, shared with Lenis. Pause canvases off screen
  (IntersectionObserver) and when the tab is hidden. Clean up everything on unmount.
- Anything that moves by itself for over 5s needs a visible pause control: one small
  "Pause motion" button in the footer, remembered in localStorage, pausing M2, M5, M7, M10, M11.
- Targets on mobile Lighthouse: Performance >= 85, Accessibility >= 95, CLS < 0.05, LCP < 2.5s. The LCP
  element (hero photo or headline) must not be delayed by the opening sequence.
- WCAG AA contrast on the photo and glass; visible focus; day and slot buttons with `aria-pressed`.

## 7. Images

Use `next/image` with files in `public/images/home/`. If a file is missing, render a designed dark
green gradient panel with the relevant line icon in its place, never a broken image, and list
what is missing at the end. Do not crop images out of the reference: it is low-resolution and has
text baked in. Expected files, and prompts to generate them (no text, no logos, no watermarks):

| File | Prompt |
| --- | --- |
| `hero.webp` 2400x1350 | Female doctor about 30, dark hair tied back, white coat, green scrubs, stethoscope, smiling at an elderly grey-haired woman seen from behind at right, modern clinic, plants, deep green cinematic light, dark empty space on left half, photoreal |
| `doctor.webp` 1200x1200 | Confident doctor matching the chosen clinician, white coat, modern clinic, dark green light, photoreal, waist up |
| `svc-general.webp` 900x900 | Black stethoscope on soft grey-green surface, studio light, dark lower third |
| `svc-chronic.webp` 900x900 | Glossy red 3D anatomical-style heart, dark teal background, dark lower third |
| `svc-sick.webp` 900x900 | Translucent glass lungs, teal glow, dark lower third |
| `svc-vaccine.webp` 900x900 | Syringe and unlabelled glass vial, cool grey background, dark lower third |
| `svc-lab.webp` 900x900 | White modern microscope, cool green light, dark lower third |

## 8. Order of work and done

Work in steps and check each in the browser before the next: tokens and fonts; header; static
hero; booking card; stats; services; quote and readout; lower sections; then motion M1 to M12;
then reduced motion, mobile, performance.

Done means all of these, with the results reported honestly:
- `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` pass.
- Screenshots at 1672x941, 1024x768 and 390x844; the first compared side by side with the
  reference and differences fixed.
- Booking: pick a day, pick a slot, continue, and the slot appears on `/book`.
- Reduced-motion mode, keyboard-only use and the pause button checked by hand.
- No console errors; `/services`, `/doctors`, `/login` and `/dashboard` still look right.
- A final list: what was built, what was skipped, which images are missing.
