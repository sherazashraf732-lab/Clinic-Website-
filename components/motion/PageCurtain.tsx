"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/ui/Logo";

/**
 * 350ms forest curtain between public routes. It never blocks interaction
 * (pointer-events-none) and is skipped entirely under reduced motion.
 */
export function PageCurtain() {
  const pathname = usePathname();
  const first = useRef(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 350);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[150] grid place-items-center bg-forest transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className={visible ? "animate-pulse" : ""}>
        <LogoMark tone="light" className="h-12 w-12" />
      </span>
    </div>
  );
}
