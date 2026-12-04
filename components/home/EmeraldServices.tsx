"use client";

import { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import primaryPhoto from "@/public/images/svc-primary-care.webp";
import chronicPhoto from "@/public/images/svc-chronic.webp";
import sameDayPhoto from "@/public/images/doctor-consult.webp";
import vaccinesPhoto from "@/public/images/svc-vaccines.webp";
import labPhoto from "@/public/images/svc-lab.webp";
import { gsap, useGSAP } from "@/lib/gsap";
import { TiltCard } from "@/components/ui/TiltCard";
import { MagneticButton } from "@/components/ui/MagneticButton";

const cards: Array<{
  slug: string;
  title: string;
  subtitle: string;
  image: StaticImageData;
}> = [
  {
    slug: "annual-physicals",
    title: "Annual Physicals",
    subtitle: "Complete primary care",
    image: primaryPhoto,
  },
  {
    slug: "chronic-disease-management",
    title: "Chronic Care",
    subtitle: "Heart health experts",
    image: chronicPhoto,
  },
  {
    slug: "same-day-sick-visits",
    title: "Same-Day Visits",
    subtitle: "Seen today, not next week",
    image: sameDayPhoto,
  },
  {
    slug: "vaccinations-travel-medicine",
    title: "Vaccinations",
    subtitle: "Stay protected",
    image: vaccinesPhoto,
  },
  {
    slug: "lab-imaging",
    title: "Lab Services",
    subtitle: "Accurate diagnostics",
    image: labPhoto,
  },
];

export function EmeraldServices() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(track.querySelectorAll("[data-service-card]"), {
          x: 80,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: track, start: "top 82%", once: true },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  const go = (next: number) => {
    const bounded = (next + cards.length) % cards.length;
    setActive(bounded);
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-card-index="${bounded}"]`);
    if (track && card) {
      track.scrollTo({
        left: card.offsetLeft - track.offsetLeft - 8,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative overflow-hidden bg-cream text-cream-ink"
    >
      <div className="shell relative pb-20 pt-20 md:pb-28 md:pt-24">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.55fr] lg:items-center lg:gap-8">
          <div>
            <p className="eyebrow flex items-center gap-3 text-accent-text">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-text" aria-hidden="true" />
              Our Services
            </p>
            <h2 className="mt-4 max-w-[14ch] font-serif text-display-m text-cream-ink md:text-[3.2rem] md:leading-[0.98]">
              Comprehensive Care Under One Roof
            </h2>
            <p className="mt-5 max-w-[38ch] text-[14.5px] leading-relaxed text-cream-ink/65">
              From preventive care to specialized treatment, we provide complete
              healthcare solutions for you and your family.
            </p>
            <div className="mt-7">
              <MagneticButton
                href="/services"
                variant="primary"
                className="rounded-full bg-forest px-5 text-[11.5px] normal-case tracking-normal hover:bg-forest-900"
              >
                Explore All Services
              </MagneticButton>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="mb-5 flex items-center justify-between lg:justify-end lg:gap-5">
              <p className="font-serif text-[1.35rem] leading-none text-cream-ink/80">
                <span aria-live="polite">{String(active + 1).padStart(2, "0")}</span>
                <span className="mx-1 text-cream-ink/30">/</span>
                <span className="text-cream-ink/35">{String(cards.length).padStart(2, "0")}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(active - 1)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-cream-ink/20 text-cream-ink/70 transition hover:border-cream-ink hover:text-cream-ink"
                  aria-label="Previous service"
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(active + 1)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-cream-ink/20 text-cream-ink/70 transition hover:border-cream-ink hover:text-cream-ink"
                  aria-label="Next service"
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              ref={trackRef}
              className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 sm:-mx-2 sm:px-2 lg:mx-0 lg:px-0"
            >
              {cards.map((card, index) => (
                <TiltCard
                  key={card.slug}
                  intensity={5}
                  glare={false}
                  className="w-[200px] shrink-0 snap-start sm:w-[215px] lg:w-[calc((100%-3rem)/5)]"
                >
                  <Link
                    href={`/services/${card.slug}`}
                    data-service-card
                    data-card-index={index}
                    className="group relative flex h-[252px] flex-col justify-end overflow-hidden rounded-2xl bg-forest p-3.5 text-cream shadow-glass transition-shadow hover:shadow-glow-soft lg:h-[264px]"
                  >
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 220px, 220px"
                      placeholder="blur"
                      className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="relative">
                      <h3 className="font-serif text-[1.3rem] leading-none text-cream">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-cream/65">{card.subtitle}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-mint">
                        Learn More
                        <ArrowRight
                          className="h-3 w-3 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
