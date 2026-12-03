import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { Badge } from "@/components/ui/Badge";
import { benefits, openings } from "@/lib/data/careers";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Work at Northfield Family Medicine in Austin. Two openings: Medical Assistant and Patient Access Coordinator, with predictable weekday hours and benefits from day one.",
  alternates: { canonical: "/careers" },
  openGraph: {
    title: "Careers · Northfield Family Medicine",
    description: "Two openings, one front desk, no overnight shifts.",
    url: "/careers",
  },
};

export default function CareersPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Careers", href: "/careers" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "Careers", href: "/careers" }]}
        eyebrow="Careers"
        title={
          <>
            Work somewhere
            <br />
            that protects the hour.
          </>
        }
        description={
          <p>
            We hire slowly and keep people. No overnight shifts, no fifteen-minute visit
            template, and a front desk that knows every patient&apos;s name. Two roles are
            open now.
          </p>
        }
      />

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="openings"
      >
        <div className="shell">
          <Reveal>
            <h2 id="openings" className="text-display-m font-semibold text-ink">
              Open roles.
            </h2>
          </Reveal>

          <div className="mt-10 space-y-6">
            {openings.map((opening) => (
              <Reveal key={opening.id}>
                <article className="grid gap-6 border-t border-ink/15 pt-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="pine">{opening.department}</Badge>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                        {opening.type}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[1.5rem] font-medium text-ink">
                      {opening.title}
                    </h3>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                      {opening.location}
                    </p>
                    <p className="mt-3 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                      {opening.summary}
                    </p>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <p className="eyebrow mb-2">You will</p>
                      <ul className="space-y-1.5">
                        {opening.responsibilities.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-soft"
                          >
                            <span
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="eyebrow mb-2">You bring</p>
                      <ul className="space-y-1.5">
                        {opening.requirements.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-soft"
                          >
                            <span
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-pine/40"
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="benefits"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <Reveal>
            <h2 id="benefits" className="text-heading font-semibold text-ink">
              What we offer.
            </h2>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink-soft">
              Benefits begin on day one. We do not use a probationary period for health
              coverage.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 border-t border-ink/10 pt-3 text-[13px] text-ink-soft"
                >
                  <span
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="apply"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-3">Apply</p>
            <h2 id="apply" className="text-heading font-semibold text-ink">
              Tell us why this clinic.
            </h2>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-soft">
              Our practice manager reads every application personally and replies within
              five business days — even when the answer is not yet.
            </p>
            <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
              This demo does not accept file uploads · production connects to the HR
              system
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="border border-ink/12 bg-paper p-6 md:p-8">
              <ApplicationForm />
            </div>
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
