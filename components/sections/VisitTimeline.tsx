"use client";

import { useRef } from "react";
import { visitSteps } from "@/lib/data/clinic";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const BEATS = [130, 470, 810, 1160];

const TRACE_PATH = `M0 112 H60 l16 0 l8 -3 l10 12 l8 -34 l9 44 l9 -19 h66
 H400 l16 0 l8 -3 l10 12 l8 -34 l9 44 l9 -19 h66
 H740 l16 0 l8 -3 l10 12 l8 -34 l9 44 l9 -19 h66
 H1080 l16 0 l8 -3 l10 12 l8 -34 l9 44 l9 -19 h60`;

/**
 * The visit, in four beats. The ECG path draws itself as the section is pinned
 * for 1600px on desktop; a dot rides the line. Mobile is scrubbed, never pinned.
 */
export function VisitTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const path = pathRef.current;
      const dot = dotRef.current;
      const steps = stepsRef.current;
      if (!section || !path || !dot || !steps || prefersReducedMotion()) return;

      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.set(dot, { opacity: 0 });

      const stepItems = steps.querySelectorAll("[data-step]");

      const media = gsap.matchMedia();
      media.add(
        {
          desktop: "(min-width: 1024px)",
          mobile: "(max-width: 1023px)",
        },
        (context) => {
          const desktop = (context.conditions as { desktop: boolean }).desktop;

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: desktop ? "top top" : "top 72%",
              end: desktop ? "+=1600" : "bottom 70%",
              pin: desktop,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const point = path.getPointAtLength(self.progress * length);
                gsap.set(dot, {
                  attr: { cx: point.x, cy: point.y },
                  opacity: self.progress > 0.015 ? 1 : 0,
                });
              },
            },
          });

          timeline.to(path, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0);
          timeline.fromTo(
            stepItems,
            { opacity: 0.32 },
            { opacity: 1, duration: 0.18, stagger: 0.2, ease: "power1.out" },
            0.04,
          );

          return () => {
            timeline.scrollTrigger?.kill();
            timeline.kill();
          };
        },
      );

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="visit"
      className="relative border-b border-ink/10 bg-bone py-section-sm lg:py-0"
    >
      <div className="shell flex flex-col justify-center lg:h-screen">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              The visit, in four beats
            </p>
            <h2 className="text-display-m font-semibold text-ink">
              What actually happens
              <br />
              when you come in.
            </h2>
          </div>
          <p className="max-w-sm text-body text-ink-soft">
            No callback lists, no chasing results. Four steps, measured, because the parts
            of care patients feel are exactly the parts we track.
          </p>
        </Reveal>

        <div className="relative mt-10 lg:mt-14">
          <svg
            viewBox="0 0 1200 160"
            preserveAspectRatio="none"
            className="h-24 w-full md:h-32"
            aria-hidden="true"
          >
            <path
              d={TRACE_PATH}
              fill="none"
              stroke="rgba(15,26,23,0.16)"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={pathRef}
              d={TRACE_PATH}
              fill="none"
              stroke="#C0711C"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle ref={dotRef} r="4" fill="#C0711C" cx="0" cy="112" />
            {BEATS.map((x) => (
              <g key={x}>
                <circle
                  cx={x}
                  cy="112"
                  r="9"
                  fill="none"
                  stroke="rgba(15,26,23,0.18)"
                  strokeWidth="1"
                />
                <circle cx={x} cy="112" r="2" fill="#0F1A17" opacity="0.35" />
              </g>
            ))}
          </svg>
        </div>

        <ol
          ref={stepsRef}
          className="mt-6 grid gap-x-8 gap-y-8 border-t border-ink/10 pt-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visitSteps.map((step, index) => (
            <li
              key={step.number}
              data-step
              style={{ opacity: 0.32 }}
              className={cn("relative", index === 0 && "lg:pr-4")}
            >
              <div className="flex items-baseline justify-between">
                <span className="readout font-mono text-[11px] tracking-[0.1em] text-accent-text">
                  {step.number}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                  {step.meta}
                </span>
              </div>
              <h3 className="mt-3 font-display text-[1.2rem] font-medium leading-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-[13.5px] leading-relaxed text-ink-soft">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
