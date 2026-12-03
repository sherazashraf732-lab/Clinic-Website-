"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useLenis } from "@/components/motion/SmoothScroll";

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Animation 10 — Back to top.
 * Appears after 1.5 viewport heights with scale + fade, shows an SVG
 * stroke-dashoffset progress ring and scrolls through Lenis.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0);
      setVisible(y > window.innerHeight * 1.5);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const element = buttonRef.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      gsap.set(element, { autoAlpha: visible ? 1 : 0 });
      return;
    }
    gsap.to(element, {
      autoAlpha: visible ? 1 : 0,
      scale: visible ? 1 : 0.8,
      duration: 0.4,
      ease: "power3.out",
      overwrite: true,
    });
  }, [visible]);

  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      data-cursor-interactive
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] right-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-ink/15 bg-bone/90 text-ink opacity-0 shadow-soft backdrop-blur transition-colors hover:border-accent hover:text-accent-text md:bottom-8 md:right-8 md:h-14 md:w-14"
      style={{ visibility: "hidden" }}
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="rgba(15,26,23,0.1)"
          strokeWidth="1.5"
        />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#C0711C"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
