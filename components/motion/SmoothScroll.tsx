"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

/**
 * Animation 9 — Smooth scrolling.
 * Lenis duration 1.15, synced to the GSAP ticker and ScrollTrigger, with anchor
 * links routed through Lenis and a header offset. Disabled under reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const instanceRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const instance = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });
    instanceRef.current = instance;
    setLenis(instance);

    instance.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!target) return;
      const id = target.getAttribute("href");
      if (!id || id === "#") return;
      const element = document.querySelector(id);
      if (!element) return;
      event.preventDefault();
      instance.scrollTo(element as HTMLElement, { offset: -84, duration: 1.2 });
    };
    document.addEventListener("click", onAnchorClick);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(tick);
      instance.destroy();
      instanceRef.current = null;
      setLenis(null);
    };
  }, []);

  // Route changes: reset scroll, drop stale ScrollTriggers, refresh measurements.
  useEffect(() => {
    const instance = instanceRef.current;
    if (instance) instance.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);

    ScrollTrigger.getAll().forEach((trigger) => {
      if (trigger.vars.id !== "persistent") trigger.kill();
    });
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 260);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
