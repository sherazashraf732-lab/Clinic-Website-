"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Animation 8 — Custom cursor.
 * 8px dot + 36px lagging ring (0.35s), grows to 64px and fills amber at 15%
 * over interactive elements, shows a label over the hero pulse or images.
 * Pointer-fine desktops only, hidden with reduced motion.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer || prefersReducedMotion()) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    setEnabled(true);
    document.body.dataset.customCursor = "true";
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power2.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power2.out" });

    let visible = false;
    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
      if (!visible) {
        visible = true;
        gsap.to([dot, ring], { autoAlpha: 1, duration: 0.25 });
      }
    };

    const onLeave = () => {
      visible = false;
      gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 });
    };

    const enterInteractive = (labelText: string) => {
      gsap.to(ring, {
        scale: 1.78,
        backgroundColor: "rgba(192,113,28,0.15)",
        borderColor: "#C0711C",
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(dot, { scale: 0.4, duration: 0.3 });
      label.textContent = labelText;
      gsap.to(label, { autoAlpha: labelText ? 1 : 0, duration: 0.25 });
    };

    const leaveInteractive = () => {
      gsap.to(ring, {
        scale: 1,
        backgroundColor: "rgba(192,113,28,0)",
        borderColor: "rgba(15,26,23,0.45)",
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(dot, { scale: 1, duration: 0.3 });
      gsap.to(label, { autoAlpha: 0, duration: 0.15 });
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const field = target.closest("input, textarea, select, [contenteditable='true']");
      if (field) {
        gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 });
        return;
      }

      const labelled = target.closest<HTMLElement>("[data-cursor-label]");
      const image = target.closest("img, figure[data-cursor-image]");
      const interactive = target.closest(
        "a, button, [role='button'], [data-cursor-interactive], summary, label",
      );

      if (labelled) enterInteractive(labelled.dataset.cursorLabel ?? "");
      else if (image) enterInteractive("View");
      else if (interactive) enterInteractive("");
      else leaveInteractive();

      gsap.to([dot, ring], { autoAlpha: 1, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      delete document.body.dataset.customCursor;
      gsap.killTweensOf([dot, ring, label]);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] hidden md:block"
    >
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-ink"
        style={{ willChange: "transform" }}
      />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-ink/45"
        style={{ willChange: "transform" }}
      >
        <span
          ref={labelRef}
          className="whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.1em] text-accent-text opacity-0"
        />
      </div>
    </div>
  );
}
