"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { directionsUrl, telHref } from "@/lib/utils";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { MagneticButton } from "@/components/ui/MagneticButton";

/** Final CTA: the giant "Book a visit." tightens its tracking as it scrolls in. */
export function CTA() {
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const text = textRef.current;
      if (!text || prefersReducedMotion()) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          text,
          { letterSpacing: "0.06em", opacity: 0.35 },
          {
            letterSpacing: "-0.055em",
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: text,
              start: "top 92%",
              end: "top 42%",
              scrub: 0.5,
            },
          },
        );
      });
      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-pine text-bone"
      aria-labelledby="cta-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 grid-paper-dark opacity-50"
        aria-hidden="true"
      />
      <div className="shell relative py-section-sm md:py-section">
        <div className="flex flex-col gap-6 border-b border-bone/15 pb-8 md:flex-row md:items-end md:justify-between">
          <p className="eyebrow text-sage-light">Next step</p>
          <p className="max-w-sm text-[13.5px] leading-relaxed text-bone/60">
            Book online in about a minute, or call and a person answers. Emergencies
            should always go to 911, not to us.
          </p>
        </div>

        <div className="pt-8">
          <h2 id="cta-heading" className="sr-only">
            Book a visit at Northfield Family Medicine
          </h2>
          <Link
            href="/book"
            className="group block w-fit"
            aria-label="Book a visit at Northfield Family Medicine"
          >
            <div
              ref={textRef}
              className="font-display text-[clamp(3.2rem,13.5vw,12.5rem)] font-semibold leading-[0.82] tracking-[-0.04em] text-bone transition-colors group-hover:text-accent-soft"
              style={{ willChange: "letter-spacing" }}
            >
              Book a visit.
            </div>
          </Link>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-bone/15 pt-7 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton href="/book" variant="light" size="lg">
              Choose a time
            </MagneticButton>
            <a
              href={telHref(clinic.phone)}
              className="link-draw inline-flex min-h-[44px] items-center gap-2 px-1 text-[14px] font-medium text-bone"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {clinic.phone}
            </a>
            <a
              href={directionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="link-draw inline-flex min-h-[44px] items-center gap-1.5 px-1 text-[14px] text-bone/75 hover:text-bone"
            >
              Directions
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.12em] text-bone/40">
            Mon–Fri {clinic.hours.mon_fri} · Sat {clinic.hours.sat}
            <span className="mt-1 block">Nurse line 24/7 · {clinic.nurseLine}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
