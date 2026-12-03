import type { Metadata } from "next";
import {
  Accessibility,
  Car,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ContactForm } from "@/components/forms/ContactForm";
import { HoursTable } from "@/components/sections/HoursTable";
import { MapBlock } from "@/components/ui/MapBlock";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { clinic } from "@/lib/data/clinic";
import { directionsUrl, fullAddress, smsHref, telHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact & directions",
  description:
    "Contact Northfield Family Medicine at 4410 N Lamar Blvd, Suite 200, Austin, TX 78756. Phone, fax, text line, hours, parking and accessibility details.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact & directions · Northfield Family Medicine",
    description: "4410 N Lamar Blvd, Suite 200, Austin, TX 78756.",
    url: "/contact",
  },
};

const channels = [
  {
    icon: Phone,
    label: "Phone",
    value: clinic.phone,
    href: telHref(clinic.phone),
    note: "Front desk, answered by a person",
  },
  {
    icon: MessageSquare,
    label: "Text line",
    value: clinic.textLine,
    href: smsHref(clinic.textLine),
    note: "Non-urgent questions, weekdays 7:30–18:00",
  },
  { icon: Printer, label: "Fax", value: clinic.fax, note: "Records and referrals" },
  {
    icon: Mail,
    label: "Email",
    value: clinic.email,
    href: `mailto:${clinic.email}`,
    note: "Not for urgent or clinical questions",
  },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Contact", href: "/contact" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "Contact", href: "/contact" }]}
        eyebrow="Contact & directions"
        title={
          <>
            North Lamar,
            <br />
            just north of 45th.
          </>
        }
        description={
          <p>
            Suite 200 on the second floor, with free garage parking on level 2. Call, text
            or send a message — the front desk answers the phone, not a service.
          </p>
        }
      />

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="contact-form"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <h2 id="contact-form" className="text-heading font-semibold text-ink">
              Send a message.
            </h2>
            <p className="mt-2 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
              For appointments, billing questions or general enquiries. Replies within one
              business day. Please do not include sensitive clinical details.
            </p>
            <div className="mt-7">
              <ContactForm />
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="border border-ink/12 bg-paper p-6">
              <p className="eyebrow">Direct lines</p>
              <ul className="mt-4 divide-y divide-ink/10">
                {channels.map((channel) => (
                  <li key={channel.label} className="py-3.5">
                    <div className="flex items-start gap-3">
                      <channel.icon
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                          {channel.label}
                        </p>
                        {channel.href ? (
                          <a
                            href={channel.href}
                            className="link-draw mt-0.5 inline-block text-[13.5px] font-medium text-ink"
                          >
                            {channel.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-[13.5px] text-ink">{channel.value}</p>
                        )}
                        <p className="mt-0.5 text-[11.5px] text-ink-mute">
                          {channel.note}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <HoursTable />
              </div>

              <div className="mt-6 border-t border-ink/10 pt-4">
                <p className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                  <span className="mt-0.5 rounded-full border border-[#A3341F]/30 bg-[#A3341F]/[0.06] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#8A2A17]">
                    911
                  </span>
                  If this is a medical emergency, call 911. The website and contact forms
                  are not monitored for emergencies.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="getting-here"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
          <Reveal>
            <h2 id="getting-here" className="text-heading font-semibold text-ink">
              Getting here.
            </h2>
            <MapBlock className="mt-5 aspect-[16/10] w-full" />
          </Reveal>

          <Reveal delay={0.05}>
            <div className="space-y-6">
              <div className="flex items-start gap-3 border-t border-ink/15 pt-4">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-[1rem] font-medium text-ink">Address</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                    {fullAddress()}
                  </p>
                  <a
                    href={directionsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw mt-2 inline-block font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink"
                  >
                    Get directions
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-ink/15 pt-4">
                <Car
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-[1rem] font-medium text-ink">Parking</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                    {clinic.parking}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-ink/15 pt-4">
                <Accessibility
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-[1rem] font-medium text-ink">
                    Accessibility
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                    Step-free north entrance, automatic doors, an elevator to the second
                    floor, accessible exam rooms and restrooms.
                  </p>
                  <a
                    href="/accessibility"
                    className="link-draw mt-2 inline-block font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink"
                  >
                    Accessibility statement
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
