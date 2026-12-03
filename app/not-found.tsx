import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TraceDivider } from "@/components/ui/TraceDivider";
import { clinic } from "@/lib/data/clinic";
import { telHref } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[75vh] items-center overflow-hidden bg-bone">
      <div
        className="pointer-events-none absolute inset-0 grid-paper opacity-50"
        aria-hidden="true"
      />
      <div className="shell relative py-16">
        <p className="eyebrow flex items-center gap-3">
          <span
            className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent"
            aria-hidden="true"
          />
          Signal lost · 404
        </p>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-display-xl font-semibold text-ink">
              404
              <span className="ml-4 align-middle font-display text-[0.32em] font-medium uppercase tracking-[0.18em] text-ink-mute">
                flatline
              </span>
            </h1>
            <p className="mt-4 max-w-[38ch] text-body-lg text-ink-soft">
              This page went off the monitor. The rest of the clinic is still running —
              start again, or call the front desk and we will point you to it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href="/">Back to the home page</MagneticButton>
            <a
              href={telHref(clinic.phone)}
              className="link-draw inline-flex min-h-[48px] items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {clinic.phone}
            </a>
          </div>
        </div>

        <div className="mt-12 border-y border-ink/12 bg-paper/50">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="h-24 w-full md:h-32"
            aria-hidden="true"
          >
            <path
              d="M0 62h240l12-4 8 10 10-26 10 40 10-20h160l10-2 8 8 8-8h140l12-6 10 16 10-10h180l10-3 8 9 8-9h300"
              fill="none"
              stroke="rgba(15,26,23,0.25)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="1108" cy="62" r="4" fill="#C0711C">
              <animate
                attributeName="r"
                values="3;6;3"
                dur="2.2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="1;0.35;1"
                dur="2.2s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
        </div>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
            Try one of these instead
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              { label: "Services", href: "/services" },
              { label: "Our doctors", href: "/doctors" },
              { label: "Book a visit", href: "/book" },
              { label: "Contact", href: "/contact" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="link-draw inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-ink"
              >
                {link.label}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        <TraceDivider className="mt-10 opacity-40" />
      </div>
    </section>
  );
}
