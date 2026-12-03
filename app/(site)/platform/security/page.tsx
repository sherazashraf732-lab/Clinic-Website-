import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { platformFaqs, safetyPillars, securityPoints } from "@/lib/data/platform";

export const metadata: Metadata = {
  title: "Security and safety",
  description:
    "How Northfield Agents is designed for a US primary care clinic: no clinical decisions, human approval, row-level security, audit logging, BAA-ready vendors and a go-live checklist.",
  alternates: { canonical: "/platform/security" },
};

export default function SecurityPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: "For clinics", href: "/platform" },
          { name: "Security", href: "/platform/security" },
        ]}
        eyebrow="Designed for, not certified"
        title="Safety is a set of rules in code, not a badge."
        description="This page describes the design of the demo system. It is not a claim of HIPAA certification, a completed security audit or a production authorization."
      />

      <section className="shell section-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {safetyPillars.map((pillar) => (
            <div key={pillar.title} className="border border-ink/15 bg-paper p-5">
              <h2 className="text-[14px] font-medium text-ink">{pillar.title}</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-mute">{pillar.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-paper py-section-sm">
        <div className="shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Architecture"
            title="Where the data lives and who can see it."
            body="Supabase Postgres with row-level security on every table, a signed-in staff profile with one role, and scheduled jobs behind a service key that never reaches the browser."
          />
          <div className="space-y-4">
            {securityPoints.map((point) => (
              <div key={point.title} className="border-l-2 border-l-accent pl-4">
                <h3 className="text-[13.5px] font-medium text-ink">{point.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-mute">{point.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell section-sm">
        <SectionHeading
          eyebrow="Go live"
          title="What has to be true before a real patient exists."
          body="The demo deliberately stops short of production. The repository ships this checklist rather than pretending it is done."
        />
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {[
            "Signed BAAs: Supabase, hosting, model provider, Twilio, email provider — each on a HIPAA-eligible plan.",
            "Twilio A2P 10DLC registration and verified sender numbers, with opt-out handling live.",
            "A paid hosting plan (the free tier is not for commercial use), with backups and tested restores.",
            "Documented retention and deletion per table, plus a breach-response runbook and a named privacy officer.",
            "A penetration test and an independent review of the RLS policies before real data.",
            "EHR integration through FHIR (athenahealth, eClinicalWorks, Epic) and a clearinghouse for eligibility checks.",
          ].map((item) => (
            <li key={item} className="border border-ink/10 bg-paper p-3 text-[12.5px] leading-relaxed text-ink-soft">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-pine py-section-sm text-bone">
        <div className="shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-bone/55">Questions</p>
            <h2 className="mt-2 text-display-m text-bone">The honest answers.</h2>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-bone/70">
              If something here is not true yet, it is on the go-live checklist rather than in a
              marketing sentence.
            </p>
            <Link href="/platform/book-demo" className="mt-5 inline-block">
              <Button variant="light" size="sm">
                Book a demo
              </Button>
            </Link>
          </div>
          <dl className="divide-y divide-bone/15">
            {platformFaqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0">
                <dt className="text-[14px] font-medium text-bone">{faq.question}</dt>
                <dd className="mt-1.5 text-[12.5px] leading-relaxed text-bone/65">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
