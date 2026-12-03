"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { doctors } from "@/lib/data/doctors";
import type { Doctor } from "@/lib/api/types";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Portrait } from "@/components/ui/Portrait";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

/**
 * Editorial doctor rows. The name slides 16px into amber on hover; on desktop a
 * portrait card follows the cursor while hovering the list.
 */
export function DoctorList() {
  const [active, setActive] = useState<Doctor | null>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const xTo = useRef<((value: number) => void) | null>(null);
  const yTo = useRef<((value: number) => void) | null>(null);

  useEffect(() => {
    const element = floatRef.current;
    if (!element || prefersReducedMotion()) return;
    xTo.current = gsap.quickTo(element, "x", { duration: 0.5, ease: "power3.out" });
    yTo.current = gsap.quickTo(element, "y", { duration: 0.5, ease: "power3.out" });
  }, []);

  const handleMove = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    xTo.current?.(event.clientX + 24);
    yTo.current?.(event.clientY - 150);
  };

  const showPortrait = (doctor: Doctor) => {
    setActive(doctor);
    if (floatRef.current && !prefersReducedMotion()) {
      gsap.to(floatRef.current, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.35,
        ease: "power3.out",
      });
    }
  };

  const hidePortrait = () => {
    setActive(null);
    if (floatRef.current && !prefersReducedMotion()) {
      gsap.to(floatRef.current, { autoAlpha: 0, scale: 0.96, duration: 0.25 });
    }
  };

  return (
    <section
      className="relative border-b border-ink/10 bg-paper py-section"
      aria-labelledby="doctors-heading"
    >
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              The care team
            </p>
            <h2 id="doctors-heading" className="text-display-m font-semibold text-ink">
              Five clinicians.
              <br />
              One front desk.
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="text-body text-ink-soft">
              Family medicine, internal medicine, women&apos;s health and cardiometabolic
              care — with the same people answering the phone each time.
            </p>
            <div className="mt-4">
              <Button href="/doctors" variant="secondary" size="sm">
                Meet the team
              </Button>
            </div>
          </div>
        </Reveal>

        <ul className="mt-12 border-t border-ink/10">
          {doctors.map((doctor) => (
            <li key={doctor.slug} className="border-b border-ink/10">
              <Link
                href={`/doctors/${doctor.slug}`}
                onPointerEnter={() => showPortrait(doctor)}
                onPointerMove={handleMove}
                onPointerLeave={hidePortrait}
                onFocus={() => showPortrait(doctor)}
                onBlur={hidePortrait}
                className="group grid items-center gap-x-6 gap-y-2 py-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:py-6"
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-panel font-mono text-[10px] tracking-[0.08em] text-ink-soft md:hidden">
                    {doctor.initials}
                  </span>
                  <span className="block">
                    <span className="flex items-center gap-2.5 font-display text-[1.35rem] font-medium leading-tight text-ink transition-all duration-500 group-hover:translate-x-4 group-hover:text-accent-text md:text-[1.65rem]">
                      {doctor.name}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute md:hidden">
                      <span>{doctor.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doctor.nextAvailable}</span>
                    </span>
                  </span>
                </span>

                <span className="hidden text-[13px] leading-snug text-ink-soft md:block">
                  {doctor.title}
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                    {doctor.yearsInPractice} yrs · {doctor.languages.join(" / ")}
                  </span>
                </span>

                <span className="hidden md:block">
                  <span className="readout block font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
                    Next: {doctor.nextAvailable}
                  </span>
                  <span
                    className={cn(
                      "mt-1 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em]",
                      doctor.acceptingNewPatients ? "text-open" : "text-ink-mute",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1 w-1 rounded-full",
                        doctor.acceptingNewPatients ? "bg-open" : "bg-ink/30",
                      )}
                      aria-hidden="true"
                    />
                    {doctor.acceptingNewPatients ? "Accepting new patients" : "Waitlist"}
                  </span>
                </span>

                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors group-hover:border-accent group-hover:text-accent-text">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
          Showing all 5 clinicians · All profiles include credentials and next openings
        </p>
      </div>

      <div
        ref={floatRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[210px] opacity-0 md:block"
        style={{ visibility: "hidden", willChange: "transform" }}
      >
        {active ? (
          <Portrait
            name={active.name}
            initials={active.initials}
            tint={active.tint}
            className="aspect-[3/4] border border-ink/15 shadow-lift"
            caption={`${active.specialty} · ${active.yearsInPractice} yrs`}
          />
        ) : null}
      </div>
    </section>
  );
}
