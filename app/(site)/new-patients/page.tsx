import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, FileText, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { InsuranceCheckForm } from "@/components/forms/InsuranceCheckForm";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Accordion } from "@/components/ui/Accordion";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { faqs } from "@/lib/data/faqs";
import { clinic, visitSteps } from "@/lib/data/clinic";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = {
  title: "New patients",
  description:
    "What to expect at your first visit to Northfield Family Medicine: a forty-minute appointment, forms to download, what to bring, and an insurance check before you arrive.",
  alternates: { canonical: "/new-patients" },
  openGraph: {
    title: "New patients · Northfield Family Medicine",
    description: "Your first visit is forty minutes. Here is exactly what happens.",
    url: "/new-patients",
  },
};

const forms = [
  {
    name: "New patient intake",
    file: "/forms/new-patient-intake.pdf",
    detail: "Health history, medications and emergency contact",
  },
  {
    name: "Records release",
    file: "/forms/records-release.pdf",
    detail: "Authorize us to request records from a prior clinic",
  },
  {
    name: "Insurance update",
    file: "/forms/insurance-update.pdf",
    detail: "Add or change the plan on file",
  },
];

const newPatientFaqIds = [
  "new-patient-first-visit",
  "new-patient-accepting",
  "what-to-bring",
  "insurance-accepted",
  "records",
];

export default function NewPatientsPage() {
  const items = newPatientFaqIds
    .map((id) => faqs.find((faq) => faq.id === id))
    .filter((faq): faq is NonNullable<typeof faq> => Boolean(faq));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "New patients", href: "/new-patients" },
        ])}
      />
      <JsonLd data={faqJsonLd(items)} />

      <PageHeader
        breadcrumbs={[{ name: "New patients", href: "/new-patients" }]}
        eyebrow="New patients"
        title={
          <>
            Forty minutes,
            <br />
            one conversation.
          </>
        }
        description={
          <p>
            You do not need a referral or a phone call. Book online, complete your history
            in the portal, and arrive with your medication list. We handle the rest —
            including labs, drawn before you leave.
          </p>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <MagneticButton href="/book">Book your first visit</MagneticButton>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            Self-pay {formatMoney(185)} · Most plans cover it
          </span>
        </div>
      </PageHeader>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="first-visit"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              What to expect
            </p>
            <h2 id="first-visit" className="text-display-m font-semibold text-ink">
              Your first visit,
              <br />
              start to finish.
            </h2>
            <p className="prose-editorial mt-5">
              The first appointment is longer because we are building the record we will
              rely on for years. Nothing is rushed, and nothing is decided before you
              understand it.
            </p>
            <div className="mt-7 flex items-start gap-3 border border-ink/12 bg-paper p-4">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <p className="text-[13px] leading-relaxed text-ink-soft">
                <strong className="font-medium text-ink">Arrive 5 minutes early.</strong>{" "}
                Check in from your phone before you park — the front desk sees it
                immediately, and the lobby wait averages nine minutes.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <ol className="divide-y divide-ink/10 border-y border-ink/10">
              {visitSteps.map((step) => (
                <li key={step.number} className="grid gap-2 py-5 sm:grid-cols-[56px_1fr]">
                  <span className="readout font-mono text-[10px] tracking-[0.1em] text-accent-text">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.15rem] font-medium text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-1 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="forms-heading"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <h2 id="forms-heading" className="text-heading font-semibold text-ink">
              Forms you can complete ahead of time.
            </h2>
            <p className="mt-3 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
              Everything is also available in the portal. Printing is optional — these are
              the same questions we ask at check-in.
            </p>
            <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {forms.map((form) => (
                <li key={form.file}>
                  <a
                    href={form.file}
                    download
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <span className="flex items-start gap-3">
                      <FileText
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block text-[13.5px] font-medium text-ink group-hover:text-accent-text">
                          {form.name}
                        </span>
                        <span className="block text-[12px] text-ink-mute">
                          {form.detail}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                      PDF
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
              Sample PDFs for this demo · the practice&apos;s real forms will replace them
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h2 className="text-heading font-semibold text-ink">What to bring.</h2>
            <ul className="mt-5 space-y-3">
              {[
                "Photo ID and your insurance card",
                "Every medication bottle, including supplements",
                "Any outside records, imaging or recent labs",
                "A list of the three questions you most want answered",
                "A parent or guardian, if the patient is under 18",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[14px] leading-relaxed text-ink-soft"
                >
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-open/30 bg-open/[0.08]">
                    <Check className="h-2.5 w-2.5 text-open" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 border border-ink/12 bg-bone p-5">
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Insurance check
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                Confirm your plan before you arrive. We verify again the day before your
                appointment.
              </p>
              <div className="mt-4">
                <InsuranceCheckForm compact />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="new-faq"
      >
        <div className="shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <Reveal>
            <h2 id="new-faq" className="text-heading font-semibold text-ink">
              New patient questions.
            </h2>
            <Link
              href="/faq"
              className="link-draw mt-5 inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink"
            >
              All questions
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <p className="mt-6 max-w-xs text-[12.5px] leading-relaxed text-ink-mute">
              Still unsure? Call {clinic.phone} and ask for the front desk. No phone tree,
              no hold music.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <Accordion
              items={items.map((faq) => ({
                id: faq.id,
                question: faq.question,
                answer: faq.answer,
              }))}
              defaultOpenId={items[0]?.id}
            />
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
