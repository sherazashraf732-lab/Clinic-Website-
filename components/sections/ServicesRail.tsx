"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/data/services";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SpotlightGrid, SpotlightCard } from "@/components/ui/SpotlightGrid";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

/**
 * Services rail: a dark pine section pinned on desktop while cards travel
 * horizontally with scroll. Mobile is a snap-scrolling vertical stack of cards.
 */
export function ServicesRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || prefersReducedMotion()) return;

      const media = gsap.matchMedia();
      media.add("(min-width: 1024px)", () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 72);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative overflow-hidden border-b border-bone/10 bg-pine-deep text-bone"
    >
      <div
        className="pointer-events-none absolute inset-0 grid-paper-dark opacity-60"
        aria-hidden="true"
      />
      <div className="relative flex flex-col justify-center lg:h-screen">
        <div className="shell pt-16 lg:pt-0">
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <Reveal className="max-w-2xl">
              <p className="eyebrow mb-4 flex items-center gap-3 text-sage-light">
                <span className="h-px w-8 bg-sage-light/50" aria-hidden="true" />
                Services
              </p>
              <h2 className="text-display-m font-semibold text-bone">
                Everyday care and long-term care,
                <br className="hidden md:block" /> in one corridor.
              </h2>
              <p className="mt-5 max-w-prose text-body-lg text-bone/65">
                Twelve services, five clinicians, one chart. Hover the grid — the light is
                the trace passing through.
              </p>
            </Reveal>
            <div className="shrink-0">
              <Button href="/services" variant="light" size="md">
                All services
              </Button>
            </div>
          </div>
        </div>

        <SpotlightGrid className="mt-10 lg:mt-12">
          <div className="no-scrollbar overflow-x-auto pb-10 lg:overflow-visible lg:pb-14">
            <div
              ref={trackRef}
              className="flex w-max snap-x snap-mandatory gap-4 px-[clamp(1.25rem,4vw,4.5rem)] lg:snap-none"
            >
              {services.map((service, index) => (
                <SpotlightCard
                  key={service.slug}
                  className="flex w-[276px] shrink-0 snap-start flex-col justify-between p-5 md:w-[320px] md:p-6"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="readout font-mono text-[10px] tracking-[0.12em] text-sage/80">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-bone/35">
                        {service.categories[0]}
                      </span>
                    </div>
                    <h3 className="mt-10 font-display text-[1.35rem] font-medium leading-[1.1] text-bone md:mt-14 md:text-[1.5rem]">
                      {service.shortName}
                    </h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-bone/60">
                      {service.summary}
                    </p>
                  </div>
                  <div className="mt-7 flex items-end justify-between gap-3 border-t border-bone/10 pt-4">
                    <span className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-bone/40">
                      {service.duration}
                    </span>
                    <Link
                      href={`/services/${service.slug}`}
                      className="group/link inline-flex h-9 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.11em] text-accent-soft"
                    >
                      Read
                      <ArrowUpRight
                        className="h-3 w-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </SpotlightGrid>

        <div className="shell pb-8">
          <div className="flex items-center justify-between border-t border-bone/12 pt-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-bone/35">
              Scroll to travel the corridor
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-bone/35">
              12 services · 1 chart
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
