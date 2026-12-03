import type { Metadata } from "next";
import { ArrowUpRight, KeyRound, Lock, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { RefillForm, RecordsForm } from "@/components/forms/PortalForms";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { clinic } from "@/lib/data/clinic";
import { telHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Patient portal",
  description:
    "Log in to the Northfield Family Medicine patient portal to see labs, visit notes and messages, or request prescription refills and medical records.",
  alternates: { canonical: "/patient-portal" },
  openGraph: {
    title: "Patient portal · Northfield Family Medicine",
    description: "Labs, notes, messages, refills and records — in one place.",
    url: "/patient-portal",
  },
};

export default function PatientPortalPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Patient portal", href: "/patient-portal" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "Patient portal", href: "/patient-portal" }]}
        eyebrow="Patient portal"
        title={
          <>
            Your chart,
            <br />
            where you left it.
          </>
        }
        description={
          <p>
            Labs, visit notes, medications, messages and video visits — all in the portal.
            Invitations are sent by email after your first appointment. The portal itself
            is a separate, HIPAA-compliant system.
          </p>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button href={clinic.portalUrl} external size="md">
            Log in to the portal
          </Button>
          <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
            <Lock className="h-3 w-3" aria-hidden="true" />
            External placeholder portal
          </span>
        </div>
      </PageHeader>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="portal-help"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <h2 id="portal-help" className="text-heading font-semibold text-ink">
              Request a refill.
            </h2>
            <p className="mt-2 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
              Routine refills are usually processed within one business day. Controlled
              substances require an appointment and cannot be requested here.
            </p>
            <div className="mt-6">
              <RefillForm />
            </div>

            <div className="mt-14 border-t border-ink/10 pt-10">
              <h2 className="text-heading font-semibold text-ink">
                Request medical records.
              </h2>
              <p className="mt-2 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                Records are released after identity verification, typically within five
                business days. There is no charge when records are sent directly to
                another provider.
              </p>
              <div className="mt-6">
                <RecordsForm />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.05} className="order-1 lg:order-2">
            <div className="border border-ink/12 bg-paper p-6 lg:sticky lg:top-28">
              <p className="eyebrow">In the portal</p>
              <ul className="mt-4 space-y-3 text-[13.5px] text-ink-soft">
                {[
                  "Lab and imaging results with plain-language notes",
                  "Visit summaries and medication lists",
                  "Secure messages to your care team",
                  "Video visit links and waiting room",
                  "Online bill pay and statements",
                  "Appointment requests and reminders",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-ink/10 pt-4">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Need an invitation?
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">
                  Call the front desk and we will resend it to the email on your chart.
                </p>
                <a
                  href={telHref(clinic.phone)}
                  className="link-draw mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {clinic.phone}
                </a>
              </div>

              <div className="mt-5 flex items-start gap-2 border-t border-ink/10 pt-4 text-[11.5px] leading-relaxed text-ink-mute">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <p>
                  Never share your portal password. Northfield will never ask for it by
                  phone or email.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-paper py-10">
        <div className="shell flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
            Need to cancel an appointment instead?
          </p>
          <a
            href="/book"
            className="link-draw inline-flex items-center gap-2 text-[13px] font-medium text-ink"
          >
            Use the reference from your confirmation
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <CTA />
    </>
  );
}
