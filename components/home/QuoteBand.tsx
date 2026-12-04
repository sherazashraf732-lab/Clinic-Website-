"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, Play, Star } from "lucide-react";
import doctorPhoto from "@/public/images/doctor-webb.webp";
import { clinic } from "@/lib/data/clinic";
import { doctors } from "@/lib/data/doctors";
import { gsap, useGSAP } from "@/lib/gsap";

const webb = doctors.find((doctor) => doctor.slug === "marcus-webb") ?? doctors[1];

const quoteWords = ["Better", "Care.", "A", "Healthier", "You."];

export function QuoteBand() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-portrait]",
          { clipPath: "inset(0 0 100% 0)", scale: 1.06 },
          {
            clipPath: "inset(0 0 0% 0)",
            scale: 1,
            duration: 1.1,
            ease: "power3.inOut",
            scrollTrigger: { trigger: root, start: "top 78%", once: true },
          },
        );
        gsap.from("[data-quote-word]", {
          opacity: 0.1,
          y: 10,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top 72%", once: true },
        });
        gsap.from("[data-readout-row]", {
          y: 14,
          opacity: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 70%", once: true },
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="on-dark relative overflow-hidden bg-forest text-cream"
      aria-labelledby="quote-heading"
    >
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-10 w-full text-cream md:h-16"
        aria-hidden="true"
      >
        <path d="M0 0h1440v34c-250 38-500 30-750-2S250 4 0 50V0Z" fill="currentColor" />
      </svg>
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(45% 65% at 82% 45%, rgba(94,230,160,0.16), transparent 70%), radial-gradient(40% 60% at 10% 20%, rgba(15,58,46,0.9), transparent 70%)",
        }}
      />

      <div className="shell relative grid gap-8 pb-20 pt-24 md:pt-28 lg:grid-cols-[0.62fr_1.05fr_0.95fr] lg:items-center lg:gap-6">
        <div className="relative mx-auto w-full max-w-[300px] lg:mx-0">
          <div
            data-portrait
            className="relative aspect-[4/4.4] overflow-hidden rounded-2xl border border-white/10"
          >
            <Image
              src={doctorPhoto}
              alt={`Portrait of ${webb.name}`}
              fill
              sizes="(max-width: 1024px) 300px, 300px"
              placeholder="blur"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
          <div className="absolute -bottom-3 -right-3 rounded-xl border border-white/10 bg-forest-900/90 px-3 py-2 backdrop-blur-md">
            <p className="text-[12px] font-semibold text-cream">{webb.name}</p>
            <p className="text-[10px] text-cream/55">{webb.title}</p>
          </div>
        </div>

        <div className="relative text-center lg:px-4 lg:text-left">
          <span className="font-serif text-[3.5rem] leading-none text-mint/70" aria-hidden="true">
            “
          </span>
          <h2
            id="quote-heading"
            className="mt-1 font-serif text-quote italic leading-[1.02] text-cream"
          >
            {quoteWords.map((word, index) => (
              <span key={`${word}-${index}`} data-quote-word className={index >= 2 ? "text-mint" : ""}>
                {word}{" "}
              </span>
            ))}
          </h2>
          <div className="mt-5 flex items-center justify-center gap-3 lg:justify-start">
            <p className="text-[12px] text-cream/60">
              {webb.credentials} · {webb.specialty}
            </p>
            <Link
              href="/doctors"
              className="group grid h-10 w-10 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-mint hover:text-mint"
              aria-label="Meet our doctors"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="glass rounded-2xl p-4 shadow-glass sm:p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-cream">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-mint/15 text-mint">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
                </span>
                Clinic Readout
              </p>
              <span className="rounded-full bg-mint/15 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-mint">
                Today
              </span>
            </div>

            <dl className="mt-1 divide-y divide-white/10">
              <div data-readout-row className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.1em] text-cream/50">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Next Opening
                </dt>
                <dd className="text-right text-[13px] font-semibold text-cream">
                  {webb.nextAvailable}
                </dd>
              </div>
              <div data-readout-row className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.1em] text-cream/50">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Lobby Wait (avg)
                </dt>
                <dd className="text-right text-[13px] font-semibold text-cream">
                  9 min <span className="text-[10px] font-normal text-cream/45">92% under 15</span>
                </dd>
              </div>
              <div data-readout-row className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.1em] text-cream/50">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  Patient Rating
                </dt>
                <dd className="flex items-center gap-1.5 text-[13px] font-semibold text-cream">
                  {clinic.rating.value}/5
                  <Star className="h-3 w-3 fill-mint text-mint" aria-hidden="true" />
                </dd>
              </div>
            </dl>

            <Link
              href="/doctors"
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-mint hover:text-cream"
            >
              See every clinician <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-4 -top-10 hidden h-36 w-36 sm:block">
            <GlassCross />
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-10 w-full text-bone md:h-16"
        aria-hidden="true"
      >
        <path d="M0 90V44c250 34 500 26 750-2s450-12 690 48v0Z" fill="currentColor" />
      </svg>
    </section>
  );
}

/** Lightweight CSS 3D glass cross with a glowing orbit. */
function GlassCross() {
  return (
    <div className="relative h-full w-full [perspective:600px]">
      <div className="absolute inset-0 animate-[spin_18s_linear_infinite] rounded-full border border-mint/20" />
      <div className="absolute inset-4 animate-[spin_12s_linear_infinite_reverse] rounded-full border border-mint/30 [transform:rotateX(62deg)]" />
      <div className="absolute inset-0 grid place-items-center [transform-style:preserve-3d]">
        <div className="relative h-16 w-16 [transform:rotateX(18deg)_rotateY(-24deg)] [transform-style:preserve-3d]">
          <span className="absolute left-1/2 top-0 h-16 w-5 -translate-x-1/2 rounded-[3px] bg-gradient-to-b from-white/40 via-mint/35 to-mint/10 shadow-[0_0_24px_rgba(94,230,160,0.45)] backdrop-blur-md" />
          <span className="absolute left-0 top-1/2 h-5 w-16 -translate-y-1/2 rounded-[3px] bg-gradient-to-r from-white/35 via-mint/35 to-mint/10 shadow-[0_0_24px_rgba(94,230,160,0.45)] backdrop-blur-md" />
          <span className="absolute left-1/2 top-0 h-16 w-5 -translate-x-1/2 translate-z-3 rounded-[3px] bg-white/10" />
        </div>
      </div>
      <span className="absolute right-2 top-4 h-1.5 w-1.5 animate-[ping_2.8s_ease-in-out_infinite] rounded-full bg-mint" />
    </div>
  );
}
