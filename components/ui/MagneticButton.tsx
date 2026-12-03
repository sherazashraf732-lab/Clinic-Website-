"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  external?: boolean;
  showArrow?: boolean;
  ariaLabel?: string;
}

/**
 * Animation 1 — Magnetic button.
 * Translates toward the cursor (x*0.3, y*0.4) with quickTo + elastic.out(1, 0.4)
 * and springs back on leave. Pointer-fine devices only; reduced motion is respected.
 */
export function MagneticButton({ children, className, ...props }: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    const wrapper = wrapperRef.current;
    if (!wrapper || prefersReducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const bounds = wrapper.getBoundingClientRect();
    const relX = event.clientX - (bounds.left + bounds.width / 2);
    const relY = event.clientY - (bounds.top + bounds.height / 2);
    const withinBounds =
      Math.abs(event.clientX - (bounds.left + bounds.width / 2)) <
        bounds.width / 2 + 40 &&
      Math.abs(event.clientY - (bounds.top + bounds.height / 2)) < bounds.height / 2 + 40;
    if (!withinBounds) return;

    gsap.to(wrapper, {
      x: relX * 0.3,
      y: relY * 0.4,
      duration: 0.5,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
  };

  const reset = () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    gsap.to(wrapper, {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
  };

  return (
    <span
      ref={wrapperRef}
      className={cn(
        "inline-flex will-change-transform",
        props.fullWidth && "w-full",
        className,
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
    >
      <Button {...props} className={cn(props.fullWidth && "w-full")}>
        {children}
      </Button>
    </span>
  );
}
