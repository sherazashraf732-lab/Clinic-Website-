import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Facebook,
  Instagram,
  MapPin,
  Phone,
  Printer,
  MessageSquare,
} from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { footerColumns, legalLinks } from "@/lib/data/navigation";
import { directionsUrl, fullAddress, telHref } from "@/lib/utils";
import { LogoMark } from "@/components/ui/Logo";
import { TraceDivider } from "@/components/ui/TraceDivider";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-pine-deep pb-20 text-bone lg:pb-0">
      <TraceDivider tone="light" className="opacity-50" />

      <div className="shell pt-14 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.7fr_0.7fr_0.7fr_1fr] lg:gap-8">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark tone="light" />
              <p className="font-display text-lg font-semibold leading-tight">
                Northfield
                <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-bone/50">
                  Family Medicine
                </span>
              </p>
            </div>
            <p className="mt-5 max-w-[26ch] text-[13.5px] leading-relaxed text-bone/60">
              Primary care in North Austin since {clinic.founded}. One clinic, one record,
              and enough time to use it.
            </p>

            <div className="mt-7 space-y-3 text-[13px] text-bone/75">
              <a
                href={directionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-2.5 hover:text-bone"
              >
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage"
                  aria-hidden="true"
                />
                <span>
                  {clinic.address.street}
                  <br />
                  {clinic.address.city}, {clinic.address.state} {clinic.address.zip}
                  <ArrowUpRight
                    className="ml-1 inline h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </span>
              </a>
              <a
                href={telHref(clinic.phone)}
                className="flex items-center gap-2.5 hover:text-bone"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                {clinic.phone}
              </a>
              <a
                href={`mailto:${clinic.email}`}
                className="flex items-center gap-2.5 hover:text-bone"
              >
                <MessageSquare
                  className="h-3.5 w-3.5 shrink-0 text-sage"
                  aria-hidden="true"
                />
                {clinic.email}
              </a>
              <p className="flex items-center gap-2.5 text-bone/55">
                <Printer
                  className="h-3.5 w-3.5 shrink-0 text-sage/70"
                  aria-hidden="true"
                />
                Fax {clinic.fax}
              </p>
            </div>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="eyebrow text-sage/80">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="link-draw text-[13.5px] text-bone/70 hover:text-bone"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <p className="eyebrow text-sage/80">Clinic hours</p>
            <dl className="mt-4 space-y-2 text-[13px]">
              <div className="flex justify-between gap-3 text-bone/70">
                <dt>Mon – Fri</dt>
                <dd className="readout text-bone/90">{clinic.hours.mon_fri}</dd>
              </div>
              <div className="flex justify-between gap-3 text-bone/70">
                <dt>Saturday</dt>
                <dd className="readout text-bone/90">{clinic.hours.sat}</dd>
              </div>
              <div className="flex justify-between gap-3 text-bone/60">
                <dt>Sunday</dt>
                <dd className="readout">{clinic.hours.sun}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-start gap-2.5 border-t border-bone/12 pt-4 text-[12.5px] leading-snug text-bone/60">
              <Clock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage"
                aria-hidden="true"
              />
              <p>
                Nurse line 24/7:{" "}
                <a
                  href={telHref(clinic.nurseLine)}
                  className="text-bone underline underline-offset-2"
                >
                  {clinic.nurseLine}
                </a>
              </p>
            </div>

            <div className="mt-6">
              <p className="eyebrow mb-3 text-sage/80">Seasonal notes</p>
              <NewsletterForm tone="dark" />
            </div>
          </div>
        </div>
      </div>

      <div className="shell mt-14">
        <p
          className="pointer-events-none select-none font-display text-[clamp(2.6rem,11vw,9.5rem)] font-semibold leading-[0.8] tracking-[-0.04em] text-bone/[0.055]"
          aria-hidden="true"
        >
          Northfield
        </p>
      </div>

      <div className="border-t border-bone/12">
        <div className="shell flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-sage/80">
              Demo content. Not a real medical practice.
            </p>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-bone/40">
              If this is a medical emergency, call 911.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[11.5px] text-bone/50 transition-colors hover:text-bone"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-1.5">
              <a
                href={clinic.socials.facebook}
                aria-label="Northfield on Facebook"
                className="grid h-8 w-8 place-items-center rounded-full border border-bone/15 text-bone/60 transition-colors hover:border-bone/40 hover:text-bone"
              >
                <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={clinic.socials.instagram}
                aria-label="Northfield on Instagram"
                className="grid h-8 w-8 place-items-center rounded-full border border-bone/15 text-bone/60 transition-colors hover:border-bone/40 hover:text-bone"
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={clinic.socials.google}
                aria-label="Northfield on Google"
                className="grid h-8 place-items-center rounded-full border border-bone/15 px-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-bone/60 transition-colors hover:border-bone/40 hover:text-bone"
              >
                G
              </a>
            </div>
          </div>
        </div>
        <div className="shell pb-6">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-bone/25">
            © {new Date().getFullYear()} {clinic.name} · {fullAddress()} · Site by the
            clinic, for the clinic
          </p>
        </div>
      </div>
    </footer>
  );
}
