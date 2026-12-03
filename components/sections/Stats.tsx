"use client";

import { useRef } from "react";
import { stats } from "@/lib/data/clinic";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Reveal } from "@/components/motion/Reveal";

/** Counters count up once on enter; the final value is already in the markup. */
export function Stats() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;

      const numbers = root.querySelectorAll<HTMLElement>("[data-counter]");
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        numbers.forEach((element) => {
          const target = Number(element.dataset.counter ?? "0");
          const suffix = element.dataset.suffix ?? "";
          const prefix = element.dataset.prefix ?? "";
          const counter = { value: 0 };
          gsap.to(counter, {
            value: target,
            duration: 1.7,
            ease: "expo.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
            onUpdate: () => {
              element.textContent = `${prefix}${Math.round(counter.value)}${suffix}`;
            },
            onComplete: () => {
              element.textContent = `${prefix}${target}${suffix}`;
            },
          });
        });
      });
      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="border-b border-ink/10 bg-bone py-section-sm"
      aria-labelledby="stats-heading"
    >
      <div className="shell">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              Measured, not claimed
            </p>
            <h2 id="stats-heading" className="text-heading font-semibold text-ink">
              The numbers we hold ourselves to.
            </h2>
          </div>
          <p className="max-w-sm font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
            Updated quarterly from visit data · Austin, TX
          </p>
        </Reveal>

        <dl className="mt-10 grid gap-y-8 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-ink/10">
          {stats.map((stat) => (
            <div key={stat.label} className="lg:px-7 lg:first:pl-0 lg:last:pr-0">
              <dd className="font-display text-[clamp(2.8rem,6vw,4.6rem)] font-semibold leading-none tracking-[-0.04em] text-ink">
                <span
                  data-counter={stat.value}
                  data-suffix={stat.suffix ?? ""}
                  data-prefix={stat.prefix ?? ""}
                >
                  {stat.prefix ?? ""}
                  {stat.value}
                  {stat.suffix ?? ""}
                </span>
              </dd>
              <dt className="mt-3 text-[13.5px] font-medium text-ink">{stat.label}</dt>
              <p className="mt-1 max-w-[26ch] text-[11.5px] leading-snug text-ink-mute">
                {stat.detail}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
