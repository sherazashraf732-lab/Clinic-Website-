"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, ArrowDown, Clock3, Star } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { doctors } from "@/lib/data/doctors";
import { getClinicStatus } from "@/lib/utils";
import { SplitText } from "@/components/motion/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PulseCanvas } from "@/components/motion/PulseCanvas";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Hero: the signature "quiet pulse" plus live mono readouts.
 * Headline lines rise from masks, then the readouts stagger in.
 */
export function Hero() {
  const readoutsRef = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState<string | null>(null);
  const [nextOpening, setNextOpening] = useState("");

  useEffect(() => {
    const status = getClinicStatus();
    setToday(status.isOpen ? "Open now" : "Closed now");
    const nextDoctor = doctors.find((doctor) => doctor.acceptingNewPatients);
    setNextOpening(nextDoctor?.nextAvailable ?? "Tomorrow · 9:20 AM");
  }, []);

  useGSAP(
    () => {
      const element = readoutsRef.current;
      if (!element) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          element.querySelectorAll("[data-readout]"),
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.09,
            delay: 0.85,
          },
        );
      });
      return () => media.revert();
    },
    { scope: readoutsRef },
  );

  return (
    <section className="relative overflow-hidden border-b border-ink/10 bg-bone">
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] grid-paper opacity-70 lg:block"
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(to left, #000 30%, transparent)",
          WebkitMaskImage: "linear-gradient(to left, #000 30%, transparent)",
        }}
      />
      <div
        className="pointer-events-none absolute left-[48%] top-0 hidden h-full w-px bg-ink/[0.08] lg:block"
        aria-hidden="true"
      />

      <div className="shell relative pt-10 md:pt-16">
        <div className="grid items-end gap-10 pb-10 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${today === "Open now" ? "bg-open" : "bg-ink/35"}`}
                  aria-hidden="true"
                />
                {today ?? "Family & internal medicine"}
              </span>
              <span className="h-px w-6 bg-ink/25" aria-hidden="true" />
              <span>North Austin · Since {clinic.founded}</span>
            </p>

            <SplitText
              lines={["Medicine that", "keeps pace", "with you."]}
              className="mt-6 text-display-xl font-semibold text-ink md:mt-8"
              delay={0.15}
            />

            <div className="mt-7 max-w-[52ch] md:mt-9">
              <p className="text-body-lg text-ink-soft">
                Primary care for the whole household. Same-day slots, an average
                fifteen-minute lobby wait, and clinicians who remember the details your
                chart does not hold.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton href="/book" size="lg">
                  Book a visit
                </MagneticButton>
                <MagneticButton href="#open-times" size="lg" variant="secondary">
                  See open times
                </MagneticButton>
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
                New patients welcome · Most plans accepted · {clinic.phone}
              </p>
            </div>
          </div>

          <div ref={readoutsRef} className="relative">
            <div className="border border-ink/15 bg-paper/70 p-5 backdrop-blur-sm md:p-6">
              <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft">
                  Clinic readout
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-open">
                  <Activity className="h-3 w-3" aria-hidden="true" />
                  Live
                </p>
              </div>

              <dl className="divide-y divide-ink/10">
                <div
                  data-readout
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                    <Clock3 className="h-3 w-3" aria-hidden="true" /> Next opening
                  </dt>
                  <dd className="readout text-right text-[15px] font-medium text-ink">
                    {nextOpening || "Checking…"}
                  </dd>
                </div>
                <div
                  data-readout
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                    Lobby wait · avg
                  </dt>
                  <dd className="readout text-[15px] font-medium text-ink">
                    9 min
                    <span className="ml-2 text-[10px] text-ink-mute">92% under 15</span>
                  </dd>
                </div>
                <div
                  data-readout
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                    Patient rating
                  </dt>
                  <dd className="flex items-center gap-1.5 text-[15px] font-medium text-ink">
                    <Star
                      className="h-3.5 w-3.5 fill-accent text-accent"
                      aria-hidden="true"
                    />
                    <span className="readout">{clinic.rating.value}</span>
                    <span className="readout text-[10px] text-ink-mute">
                      / {clinic.rating.count.toLocaleString()}
                    </span>
                  </dd>
                </div>
                <div
                  data-readout
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                    Languages
                  </dt>
                  <dd className="readout text-[12px] text-ink-soft">EN · ES · हिन्दी</dd>
                </div>
              </dl>

              <div className="mt-1 flex items-center justify-between border-t border-ink/10 pt-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                  N 30.3194 / W 97.7289
                </p>
                <a
                  href="#open-times"
                  className="link-draw flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-accent-text"
                >
                  Open times
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <p className="mt-3 max-w-[34ch] font-mono text-[9.5px] leading-relaxed tracking-[0.06em] text-ink-mute">
              Lobby wait and rating update weekly from visit data. Opening times reflect
              live scheduling, in clinic time.
            </p>
          </div>
        </div>
      </div>

      {/* Signature element: the live pulse */}
      <div className="relative border-t border-ink/10">
        <div className="shell">
          <div className="flex items-center justify-between py-2.5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">
              Trace 01 · Northfield
            </p>
            <p className="hidden font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute sm:block">
              Move your cursor across the line
            </p>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-accent-text">
              60 bpm · steady
            </p>
          </div>
          <div className="grid-paper-fine relative h-32 w-full overflow-hidden border-y border-ink/10 bg-bone/40 md:h-40">
            <PulseCanvas />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-bone to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-bone to-transparent" />
          </div>
          <div className="flex items-center justify-between py-2.5 pb-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
              Fig. 1 — a quiet pulse, drawn continuously
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
              7:30 AM – 6:00 PM
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
