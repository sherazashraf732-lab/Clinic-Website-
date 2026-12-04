import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  GraduationCap,
  Languages,
  Star,
  Stethoscope,
} from "lucide-react";
import { doctors, getDoctorBySlug } from "@/lib/data/doctors";
import { clinic } from "@/lib/data/clinic";
import { Breadcrumbs } from "@/components/ui/PageHeader";
import { Portrait } from "@/components/ui/Portrait";
import { Badge } from "@/components/ui/Badge";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, physicianJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return doctors.map((doctor) => ({ slug: doctor.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const doctor = getDoctorBySlug(params.slug);
  if (!doctor) return { title: "Clinician not found" };
  return {
    title: doctor.name,
    description: `${doctor.name}, ${doctor.title} at Northfield Family Medicine in Austin. ${doctor.yearsInPractice} years in practice. ${doctor.bio[0]}`,
    alternates: { canonical: `/doctors/${doctor.slug}` },
    openGraph: {
      title: `${doctor.name} · Northfield Family Medicine`,
      description: `${doctor.title} · ${doctor.languages.join(", ")} · Accepting new patients: ${
        doctor.acceptingNewPatients ? "yes" : "waitlist"
      }`,
      url: `/doctors/${doctor.slug}`,
    },
  };
}

const sampleSlots = ["9:20 AM", "11:40 AM", "2:40 PM"];

export default function DoctorPage({ params }: { params: { slug: string } }) {
  const doctor = getDoctorBySlug(params.slug);
  if (!doctor) notFound();

  const credentials = [
    { label: "Specialty", value: doctor.specialty, icon: Stethoscope },
    { label: "Education", value: doctor.education.join("; "), icon: GraduationCap },
    { label: "Residency", value: doctor.residency, icon: GraduationCap },
    { label: "Board certification", value: doctor.boardCertification, icon: Stethoscope },
    { label: "Languages", value: doctor.languages.join(", "), icon: Languages },
    {
      label: "Years in practice",
      value: `${doctor.yearsInPractice} years`,
      icon: CalendarCheck,
    },
  ];

  return (
    <>
      <JsonLd data={physicianJsonLd(doctor)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Our doctors", href: "/doctors" },
          { name: doctor.shortName, href: `/doctors/${doctor.slug}` },
        ])}
      />

      <section className="border-b border-ink/10 bg-bone">
        <div className="on-dark bg-forest">
        <div className="shell pb-6 pt-28">
          <Breadcrumbs
            items={[
              { name: "Our doctors", href: "/doctors" },
              { name: doctor.shortName, href: `/doctors/${doctor.slug}` },
            ]}
          />
        </div>
        </div>
        <div className="shell grid gap-10 pb-12 pt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:pb-16">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <Portrait
                name={doctor.name}
                initials={doctor.initials}
                tint={doctor.tint}
                className="aspect-[4/5] w-full border border-ink/12"
                caption={`${doctor.specialty} · Since ${new Date().getFullYear() - doctor.yearsInPractice}`}
              />
              <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink/10 pt-4">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute">
                    Patient rating
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[14px] text-ink">
                    <Star
                      className="h-3.5 w-3.5 fill-accent text-accent"
                      aria-hidden="true"
                    />
                    <span className="readout">{doctor.rating.value}</span>
                    <span className="font-mono text-[9px] text-ink-mute">
                      ({doctor.rating.count} reviews)
                    </span>
                  </p>
                </div>
                <Badge tone={doctor.acceptingNewPatients ? "open" : "neutral"}>
                  {doctor.acceptingNewPatients ? "Accepting new patients" : "Waitlist"}
                </Badge>
              </div>
              <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                Portrait placeholder · real photography coming soon
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <p className="eyebrow">
              {doctor.title} · {doctor.credentials}
            </p>
            <h1 className="mt-4 text-display-l font-semibold text-ink">{doctor.name}</h1>

            <blockquote className="mt-7 border-l-2 border-accent pl-5">
              <p className="font-display text-[clamp(1.25rem,2vw,1.6rem)] font-medium leading-snug text-ink">
                “{doctor.quote}”
              </p>
            </blockquote>

            <div className="prose-editorial mt-7">
              {doctor.bio.map((paragraph) => (
                <p key={paragraph.slice(0, 20)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton href="/book">Book with {doctor.shortName}</MagneticButton>
              <a
                href={`tel:+1${clinic.phone.replace(/\D/g, "")}`}
                className="link-draw inline-flex min-h-[48px] items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink"
              >
                Call the front desk
              </a>
            </div>

            <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {credentials.map((row) => (
                <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[190px_1fr]">
                  <dt className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                    <row.icon className="h-3 w-3" aria-hidden="true" />
                    {row.label}
                  </dt>
                  <dd className="text-[13.5px] leading-relaxed text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-7">
              <p className="eyebrow mb-2">Special interests</p>
              <ul className="flex flex-wrap gap-2">
                {doctor.interests.map((interest) => (
                  <li key={interest}>
                    <Badge tone="pine">{interest}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="next-slots"
      >
        <div className="shell grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-3">Openings</p>
            <h2 id="next-slots" className="text-heading font-semibold text-ink">
              Next three openings with {doctor.shortName}.
            </h2>
            <p className="mt-3 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
              Sample times from the live schedule. Choosing one holds it while you finish
              booking.
            </p>
            <ul className="mt-6 space-y-2">
              {sampleSlots.map((time) => (
                <li key={time}>
                  <Link
                    href="/book"
                    className="group flex items-center justify-between gap-3 border border-ink/12 bg-bone px-4 py-3.5 transition-colors hover:border-accent"
                  >
                    <span className="readout text-[14px] text-ink">
                      {doctor.nextAvailable.split("·")[0]?.trim() ?? "Tomorrow"} · {time}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-soft transition-colors group-hover:text-accent-text">
                      Hold
                      <ArrowRight
                        className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
              Sample times for this demo · live openings appear in booking
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <p className="eyebrow mb-3">Patient reviews</p>
            <h2 className="text-heading font-semibold text-ink">What patients say.</h2>
            <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {doctor.reviews.map((review) => (
                <li key={`${review.name}-${review.date}`} className="py-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[13.5px] font-medium text-ink">{review.name}</p>
                    <p className="flex items-center gap-1 font-mono text-[10px] text-ink-soft">
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star
                          key={index}
                          className="h-3 w-3 fill-accent text-accent"
                          aria-hidden="true"
                        />
                      ))}
                    </p>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                    {review.text}
                  </p>
                  <p className="mt-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                    {new Date(`${review.date}T12:00:00`).toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    · Demo review
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
