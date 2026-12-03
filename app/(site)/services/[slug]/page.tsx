import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock3, ShieldCheck } from "lucide-react";
import { getServiceBySlug, services } from "@/lib/data/services";
import { getDoctorBySlug } from "@/lib/data/doctors";
import { clinic } from "@/lib/data/clinic";
import { PageHeader } from "@/components/ui/PageHeader";
import { Accordion } from "@/components/ui/Accordion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/motion/Reveal";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const service = getServiceBySlug(params.slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.name,
    description: service.summary,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${service.name} · Northfield Family Medicine`,
      description: service.summary,
      url: `/services/${service.slug}`,
    },
  };
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const service = getServiceBySlug(params.slug);
  if (!service) notFound();

  const related = service.relatedDoctors
    .map((slug) => getDoctorBySlug(slug))
    .filter((doctor): doctor is NonNullable<typeof doctor> => Boolean(doctor));

  const faqJson = faqJsonLd(
    service.faqs.map((faq, index) => ({
      id: `${service.slug}-${index}`,
      category: "New patients" as const,
      question: faq.question,
      answer: faq.answer,
    })),
  );

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={faqJson} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
          { name: service.shortName, href: `/services/${service.slug}` },
        ])}
      />

      <PageHeader
        breadcrumbs={[
          { name: "Services", href: "/services" },
          { name: service.shortName, href: `/services/${service.slug}` },
        ]}
        eyebrow={service.categories.join(" · ")}
        title={service.name}
        description={<p className="max-w-prose">{service.tagline}</p>}
      >
        <div className="flex flex-wrap items-center gap-3">
          <MagneticButton href="/book">Book this visit</MagneticButton>
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {service.duration}
          </span>
        </div>
      </PageHeader>

      <div className="shell grid gap-12 py-12 lg:grid-cols-[1.5fr_0.8fr] lg:gap-16 lg:py-16">
        <div className="min-w-0">
          <Reveal>
            <h2 className="text-heading font-semibold text-ink">Overview</h2>
            <div className="prose-editorial mt-4">
              {service.overview.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12">
            <h2 className="text-heading font-semibold text-ink">What to expect</h2>
            <ol className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
              {service.whatToExpect.map((step) => (
                <li key={step.title} className="grid gap-2 py-5 sm:grid-cols-[56px_1fr]">
                  <span>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-accent/40 font-mono text-[9px] text-accent-text">
                      {String(service.whatToExpect.indexOf(step) + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <div>
                    <h3 className="font-display text-[1.1rem] font-medium text-ink">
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

          <Reveal className="mt-12">
            <h2 className="text-heading font-semibold text-ink">Conditions we treat</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {service.conditions.map((condition) => (
                <li key={condition}>
                  <Badge tone="neutral">{condition}</Badge>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="mt-12">
            <h2 className="text-heading font-semibold text-ink">How to prepare</h2>
            <ul className="mt-4 space-y-3">
              {service.preparation.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[14px] leading-relaxed text-ink-soft"
                >
                  <Check
                    className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-text"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="mt-12">
            <h2 className="text-heading font-semibold text-ink">
              Questions about this service
            </h2>
            <div className="mt-4">
              <Accordion
                items={service.faqs.map((faq, index) => ({
                  id: `${service.slug}-${index}`,
                  question: faq.question,
                  answer: faq.answer,
                }))}
                defaultOpenId={`${service.slug}-0`}
              />
            </div>
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-ink/12 bg-paper p-6">
            <p className="eyebrow">At a glance</p>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Typical length
                </dt>
                <dd className="mt-0.5 text-[14px] text-ink">{service.duration}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Where
                </dt>
                <dd className="mt-0.5 text-[14px] text-ink">
                  {service.categories.includes("Virtual")
                    ? "Video visit or in clinic"
                    : `${clinic.address.street}`}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Insurance
                </dt>
                <dd className="mt-0.5 flex items-start gap-2 text-[13px] leading-relaxed text-ink-soft">
                  <ShieldCheck
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-open"
                    aria-hidden="true"
                  />
                  <span>{service.insuranceNote}</span>
                </dd>
              </div>
            </dl>
            <div className="mt-5">
              <MagneticButton href="/book" fullWidth size="sm">
                Book a visit
              </MagneticButton>
            </div>
          </div>

          {related.length > 0 ? (
            <div className="mt-6">
              <p className="eyebrow mb-3">Usually seen by</p>
              <ul className="divide-y divide-ink/10 border-y border-ink/10">
                {related.map((doctor) => (
                  <li key={doctor.slug}>
                    <Link
                      href={`/doctors/${doctor.slug}`}
                      className="group flex items-center justify-between gap-3 py-3"
                    >
                      <span>
                        <span className="block text-[13.5px] font-medium text-ink transition-colors group-hover:text-accent-text">
                          {doctor.name}
                        </span>
                        <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                          {doctor.title}
                        </span>
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-ink-mute transition-transform group-hover:translate-x-1 group-hover:text-accent-text"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="mt-6 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
            Questions about coverage? Call{" "}
            <a
              href={`tel:+1${clinic.phone.replace(/\D/g, "")}`}
              className="underline underline-offset-2"
            >
              {clinic.phone}
            </a>
          </p>
        </aside>
      </div>

      <CTA />
    </>
  );
}
