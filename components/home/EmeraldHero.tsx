"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  HeartHandshake,
  Play,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import heroPhoto from "@/public/images/hero-doctor-patient.webp";
import { clinic } from "@/lib/data/clinic";
import { doctors } from "@/lib/data/doctors";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Dialog } from "@/components/ui/Dialog";
import { HomeBookingCard } from "@/components/home/HomeBookingCard";

/**
 * Emerald Care hero. The entrance timeline, parallax and ECG are all
 * transform/opacity only and collapse to a static final state under reduced
 * motion. Every number comes from lib/data, not the mock-up.
 */
export function EmeraldHero({ videoAvailable }: { videoAvailable: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const years = new Date().getFullYear() - clinic.founded;
  const statItems = [
    {
      icon: Users,
      value: "12K+",
      counter: 12,
      suffix: "K+",
      label: "Happy Patients",
    },
    {
      icon: StethoscopeIcon,
      value: String(doctors.length),
      counter: doctors.length,
      suffix: "",
      label: "Expert Doctors",
    },
    {
      icon: Star,
      value: `${clinic.rating.value}/5`,
      counter: clinic.rating.value,
      suffix: "/5",
      label: "Patient Satisfaction",
      decimals: 1,
    },
    {
      icon: ShieldCheck,
      value: `${years}+`,
      counter: years,
      suffix: "+",
      label: "Years of Trusted Care",
    },
  ];

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const lines = root.querySelectorAll<HTMLElement>("[data-hero-line]");
        const timeline = gsap.timeline({ defaults: { ease: "power4.out" } });

        timeline
          .from("[data-hero-pill]", { y: 16, opacity: 0, duration: 0.7 }, 0)
          .from(
            lines,
            { yPercent: 112, duration: 1.05, stagger: 0.12 },
            0.08,
          )
          .fromTo(
            "[data-hero-sweep]",
            { backgroundPosition: "180% 0" },
            { backgroundPosition: "-80% 0", duration: 1.1, ease: "power2.inOut" },
            0.55,
          )
          .from(
            "[data-hero-sub], [data-hero-cta]",
            { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 },
            0.5,
          )
          .fromTo(
            photoRef.current,
            { scale: 1.08, opacity: 0.2, filter: "blur(8px)" },
            {
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1.5,
              ease: "power3.out",
            },
            0.15,
          )
          .from(
            cardRef.current,
            { x: 64, opacity: 0, duration: 0.9 },
            0.75,
          )
          .from(
            "[data-stat-item]",
            { y: 18, opacity: 0, duration: 0.7, stagger: 0.07 },
            1.05,
          );

        // ECG: draw the line, then let a pulse head travel it forever.
        const path = root.querySelector<SVGPathElement>("[data-ecg-path]");
        if (path) {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.7,
            ease: "power2.inOut",
            delay: 0.25,
          });
        }

        // Count-ups keep the final value in the markup for no-JS/reduced motion.
        root.querySelectorAll<HTMLElement>("[data-counter]").forEach((element) => {
          const target = Number(element.dataset.counter ?? "0");
          const decimals = Number(element.dataset.decimals ?? "0");
          const suffix = element.dataset.suffix ?? "";
          const proxy = { value: 0 };
          gsap.to(proxy, {
            value: target,
            duration: 1.5,
            ease: "expo.out",
            delay: 1.15,
            onUpdate: () => {
              element.textContent = `${proxy.value.toFixed(decimals)}${suffix}`;
            },
            onComplete: () => {
              element.textContent = `${target.toFixed(decimals)}${suffix}`;
            },
          });
        });

        // Scroll parallax: photo drifts slower, copy lifts and fades a little.
        if (photoRef.current) {
          gsap.to(photoRef.current, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
        if (copyRef.current) {
          gsap.to(copyRef.current, {
            y: -36,
            opacity: 0.88,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        // Subtle pointer parallax, capped at 8px.
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        if (finePointer && photoRef.current && cardRef.current) {
          const photoX = gsap.quickTo(photoRef.current, "x", {
            duration: 0.8,
            ease: "power3.out",
          });
          const photoY = gsap.quickTo(photoRef.current, "y", {
            duration: 0.8,
            ease: "power3.out",
          });
          const cardX = gsap.quickTo(cardRef.current, "x", {
            duration: 0.9,
            ease: "power3.out",
          });
          const cardY = gsap.quickTo(cardRef.current, "y", {
            duration: 0.9,
            ease: "power3.out",
          });
          const onMove = (event: PointerEvent) => {
            const relX = event.clientX / window.innerWidth - 0.5;
            const relY = event.clientY / window.innerHeight - 0.5;
            photoX(relX * 8);
            photoY(relY * 8);
            cardX(relX * -6);
            cardY(relY * -6);
          };
          root.addEventListener("pointermove", onMove);
          return () => root.removeEventListener("pointermove", onMove);
        }
        return undefined;
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="on-dark relative overflow-hidden bg-forest text-cream"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(70% 90% at 78% 18%, rgba(15,58,46,0.85) 0%, transparent 62%), radial-gradient(45% 55% at 52% 42%, rgba(94,230,160,0.10) 0%, transparent 70%), linear-gradient(180deg, #0A241D 0%, #071A14 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-20 grid-paper-dark"
        aria-hidden="true"
      />

      <div className="shell relative pb-24 pt-28 md:pt-32 lg:pb-32 lg:pt-36">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div ref={copyRef} className="relative z-10">
            <p
              data-hero-pill
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-cream/85 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
              </span>
              Trusted Care Since {clinic.founded}
            </p>

            <h1 className="mt-6 font-serif text-display-xl leading-[0.92] tracking-[-0.02em] sm:text-[clamp(3.6rem,7vw,5.8rem)]">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block text-cream">
                  Your Health,
                </span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span
                  data-hero-line
                  data-hero-sweep
                  className="block bg-[linear-gradient(100deg,#5EE6A0_0%,#B9F5D2_38%,#5EE6A0_58%,#F5F1E8_100%)] bg-[length:220%_100%] bg-clip-text italic text-transparent"
                >
                  Our Priority
                </span>
              </span>
            </h1>

            <p
              data-hero-sub
              className="mt-5 max-w-[46ch] text-[15.5px] leading-relaxed text-cream/70 md:text-[16.5px]"
            >
              Compassionate care, advanced medicine, and a healthier tomorrow — together.
              Same-day visits, on-site labs, and clinicians who remember the details.
            </p>

            <div data-hero-cta className="mt-7 flex flex-wrap items-center gap-4">
              <MagneticButton
                href="/book"
                size="lg"
                variant="light"
                className="rounded-full px-6 text-[12px] normal-case tracking-normal"
              >
                Book an Appointment
              </MagneticButton>
              {videoAvailable ? (
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="group inline-flex items-center gap-3 text-[13px] font-medium text-cream/85 transition-colors hover:text-mint"
                >
                  <span className="relative grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors group-hover:border-mint">
                    <span className="absolute inset-0 animate-ping rounded-full border border-mint/30 [animation-duration:3s]" />
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  </span>
                  Watch Our Care
                </button>
              ) : (
                <Link
                  href="/doctors"
                  className="group inline-flex items-center gap-3 text-[13px] font-medium text-cream/85 transition-colors hover:text-mint"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 transition-colors group-hover:border-mint">
                    <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  </span>
                  Meet our doctors
                </Link>
              )}
            </div>

            <p className="mt-6 text-[11px] text-cream/40">
              New patients welcome · Most plans accepted · {clinic.phone}
            </p>
          </div>

          <div className="relative z-0 lg:-mr-10 lg:min-h-[560px]">
            <div
              ref={photoRef}
              className="relative h-[300px] overflow-hidden rounded-2xl sm:h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[112%] lg:rounded-l-[2.5rem] lg:rounded-r-none"
            >
              <Image
                src={heroPhoto}
                alt="A Northfield clinician talking with a patient in a bright exam room"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 56vw"
                placeholder="blur"
                className="object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-forest via-forest/25 to-transparent"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-forest via-transparent to-transparent lg:from-forest/80"
                aria-hidden="true"
              />
            </div>

            <div
              ref={cardRef}
              className="relative z-20 mx-auto mt-4 w-full max-w-[340px] sm:max-w-[380px] lg:absolute lg:bottom-6 lg:right-0 lg:mt-0 lg:w-[315px]"
            >
              <HomeBookingCard />
            </div>
          </div>
        </div>

        <div className="glass relative z-20 mt-12 rounded-2xl px-4 py-5 sm:px-6 lg:mt-16">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-[repeat(4,minmax(0,1fr))_1.25fr] lg:items-center lg:gap-0 lg:divide-x lg:divide-white/10">
            {statItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  data-stat-item
                  className={`flex items-center gap-3 lg:px-6 ${index === 0 ? "lg:pl-0" : ""}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint/10 text-mint">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-serif text-[1.5rem] leading-none text-cream">
                      <span
                        data-counter={item.counter}
                        data-suffix={item.suffix}
                        data-decimals={item.decimals ?? 0}
                      >
                        {item.value}
                      </span>
                    </span>
                    <span className="mt-1 block text-[10.5px] text-cream/55">
                      {item.label}
                    </span>
                  </span>
                </div>
              );
            })}
            <div className="col-span-2 flex items-center gap-3 border-t border-white/10 pt-4 lg:col-span-1 lg:border-l lg:border-t-0 lg:px-6 lg:pt-0">
              <Activity className="h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
              <p className="text-[12px] leading-snug text-cream/70">
                Healthier Community.
                <br />
                A Stronger Tomorrow.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Glowing ECG line between the headline and the photo. */}
      <svg
        viewBox="0 0 420 70"
        className="pointer-events-none absolute left-[42%] top-[32%] hidden w-[26%] max-w-[420px] text-mint lg:block"
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <filter id="ecg-glow" x="-40%" y="-120%" width="180%" height="340%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          data-ecg-path
          d="M0 40h84l12-22 10 36 12-30 10 16h58l8-10 8 14h70l10-26 12 34 10-8h106"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#ecg-glow)"
          opacity="0.85"
        />
        <circle r="3.2" fill="#E9FFF3" filter="url(#ecg-glow)">
          <animateMotion
            dur="2.4s"
            repeatCount="indefinite"
            path="M0 40h84l12-22 10 36 12-30 10 16h58l8-10 8 14h70l10-26 12 34 10-8h106"
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="linear"
          />
        </circle>
      </svg>

      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-12 w-full text-cream md:h-20"
        aria-hidden="true"
      >
        <path d="M0 110V44c250 38 500 26 750-4s450-32 690 20v50Z" fill="currentColor" />
      </svg>

      <Dialog
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title="Watch Our Care"
        description="A short look inside the clinic. The full film is being edited."
        className="border-white/10 bg-forest text-cream"
      >
        <div className="grid aspect-video place-items-center rounded-xl border border-white/10 bg-forest-950">
          <div className="text-center">
            <Play className="mx-auto h-8 w-8 text-mint" aria-hidden="true" />
            <p className="mt-3 text-[13px] text-cream/70">Video coming soon.</p>
            <p className="mt-1 text-[11px] text-cream/40">
              Meanwhile, come meet the people who make it.
            </p>
          </div>
        </div>
        <Link
          href="/doctors"
          className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-mint hover:text-cream"
        >
          Meet our doctors <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </Dialog>
    </section>
  );
}

function StethoscopeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 3v6a5 5 0 0 0 10 0V3" />
      <path d="M10 14v3a4 4 0 0 0 8 0v-2" />
      <circle cx="18" cy="12" r="2.2" />
    </svg>
  );
}
