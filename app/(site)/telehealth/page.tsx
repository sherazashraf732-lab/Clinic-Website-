import type { Metadata } from "next";
import { Check, Laptop, ShieldCheck, Wifi, X } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Accordion } from "@/components/ui/Accordion";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { faqs } from "@/lib/data/faqs";
import { getServiceBySlug } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Telehealth video visits",
  description:
    "How video visits work at Northfield Family Medicine: browser-based, no app, covered by most plans, and best for follow-ups, results reviews and rashes. $85 self-pay.",
  alternates: { canonical: "/telehealth" },
  openGraph: {
    title: "Telehealth · Northfield Family Medicine",
    description: "The same clinician, in the browser, from wherever your day put you.",
    url: "/telehealth",
  },
};

const canTreat = [
  "Medication adjustments and refills",
  "Lab and imaging results review",
  "Rashes and minor skin concerns",
  "Cold, flu and sinus symptoms",
  "Mental health check-ins",
  "Contraception continuation",
  "Travel advice and prescriptions",
  "Follow-up after a hospital stay",
];

const cannotTreat = [
  "Ear exams and suspected ear infections",
  "Listening to lungs or heart",
  "Abdominal pain that needs an exam",
  "Lacerations needing stitches",
  "Suspected fractures or injuries",
  "Anything needing an X-ray or EKG",
  "Controlled substance prescriptions",
  "A first visit for complex symptoms",
];

const telehealthFaqs = faqs.filter((faq) =>
  ["telehealth-when", "portal", "billing-estimate", "languages"].includes(faq.id),
);

export default function TelehealthPage() {
  const service = getServiceBySlug("telehealth");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Telehealth", href: "/telehealth" },
        ])}
      />
      <JsonLd data={faqJsonLd(telehealthFaqs)} />

      <PageHeader
        breadcrumbs={[{ name: "Telehealth", href: "/telehealth" }]}
        eyebrow="Video visits"
        title={
          <>
            The same clinician,
            <br />
            from wherever you are.
          </>
        }
        description={
          <p>
            Video visits run in your browser through the patient portal. No app, no
            download, no separate account. Most commercial plans and Medicare cover them;
            self-pay is $85.
          </p>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <MagneticButton href="/book">Book a video visit</MagneticButton>
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            HIPAA-compliant platform
          </span>
        </div>
      </PageHeader>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="how-it-works"
      >
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              How it works
            </p>
            <h2 id="how-it-works" className="text-display-m font-semibold text-ink">
              Three steps, fifteen minutes.
            </h2>
          </Reveal>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {(service?.whatToExpect ?? []).map((step, index) => (
              <li key={step.title} className="border-t border-ink/15 pt-5">
                <Reveal>
                  <span className="readout font-mono text-[10px] tracking-[0.12em] text-accent-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-display text-[1.15rem] font-medium text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                    {step.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="suitable"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <h2 id="suitable" className="text-heading font-semibold text-ink">
              What works by video.
            </h2>
            <ul className="mt-5 space-y-2.5">
              {canTreat.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13.5px] text-ink-soft"
                >
                  <Check
                    className="mt-1 h-3.5 w-3.5 shrink-0 text-open"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="text-heading font-semibold text-ink">What needs hands.</h2>
            <ul className="mt-5 space-y-2.5">
              {cannotTreat.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13.5px] text-ink-soft"
                >
                  <X
                    className="mt-1 h-3.5 w-3.5 shrink-0 text-ink/35"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-ink/10 pt-4 text-[12.5px] leading-relaxed text-ink-mute">
              If a video visit turns into an in-person visit the same day, you are not
              charged twice.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="tech"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <h2 id="tech" className="text-heading font-semibold text-ink">
              What you need.
            </h2>
            <ul className="mt-5 space-y-4">
              {[
                {
                  icon: Laptop,
                  title: "A browser",
                  body: "Chrome, Safari, Edge or Firefox on a phone, tablet or computer.",
                },
                {
                  icon: Wifi,
                  title: "A steady connection",
                  body: "About 2 Mbps up and down. Audio-only fallback if the video drops.",
                },
                {
                  icon: ShieldCheck,
                  title: "A private space",
                  body: "Somewhere you can speak freely. Headphones help with clarity.",
                },
              ].map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 border-t border-ink/10 pt-4"
                >
                  <item.icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[13.5px] font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="text-heading font-semibold text-ink">
              Video visit questions.
            </h2>
            <div className="mt-4">
              <Accordion
                items={telehealthFaqs.map((faq) => ({
                  id: faq.id,
                  question: faq.question,
                  answer: faq.answer,
                }))}
                defaultOpenId="telehealth-when"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
