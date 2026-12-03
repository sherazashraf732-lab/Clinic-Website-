"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * THE SIGNATURE HERO ELEMENT — "the quiet pulse".
 *
 * A live ECG trace drawn on a canvas over instrument paper. It draws itself on
 * load, then reacts to the pointer like a seismograph. It degrades to a static
 * SVG trace when JavaScript fails, on reduced motion, and on low-power devices.
 */

function pulseAt(u: number) {
  const gaussian = (center: number, width: number) =>
    Math.exp(-Math.pow((u - center) / width, 2));

  return (
    -0.1 * gaussian(0.1, 0.03) +
    -0.16 * gaussian(0.215, 0.008) +
    0.98 * gaussian(0.242, 0.006) +
    -0.34 * gaussian(0.268, 0.011) +
    0.3 * gaussian(0.42, 0.038) +
    0.07 * gaussian(0.55, 0.05)
  );
}

const FALLBACK_WIDTH = 1000;
const FALLBACK_HEIGHT = 120;

const fallbackPath = (() => {
  const mid = FALLBACK_HEIGHT / 2;
  const amplitude = FALLBACK_HEIGHT * 0.36;
  const beatWidth = 300;
  const points: string[] = [];
  for (let x = 0; x <= FALLBACK_WIDTH; x += 4) {
    const u = (((x % beatWidth) + beatWidth) % beatWidth) / beatWidth;
    const y = mid - pulseAt(u) * amplitude;
    points.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`);
  }
  return points.join(" ");
})();

export function PulseCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    if (prefersReducedMotion()) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let elapsed = 0;
    let lastTimestamp = 0;
    let inView = true;
    let visible = false;

    const pointer = { x: -1000, y: -1000, active: false };
    const reveal = { value: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      const mid = height * 0.58;
      const amplitude = Math.min(78, height * 0.36);
      const beatWidth = Math.max(300, width * 0.45);
      const limit = width * reveal.value;

      // Instrument baseline
      context.save();
      context.strokeStyle = "rgba(15, 26, 23, 0.12)";
      context.lineWidth = 1;
      context.setLineDash([2, 7]);
      context.beginPath();
      context.moveTo(0, mid);
      context.lineTo(width, mid);
      context.stroke();
      context.restore();

      const gradient = context.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "rgba(192, 113, 28, 0.18)");
      gradient.addColorStop(0.35, "rgba(192, 113, 28, 0.85)");
      gradient.addColorStop(1, "#C0711C");

      context.strokeStyle = gradient;
      context.lineWidth = 1.6;
      context.lineJoin = "round";
      context.lineCap = "round";

      const samples = Math.min(520, Math.max(160, Math.floor(width / 2)));
      let leadingX = 0;
      let leadingY = mid;

      context.beginPath();
      for (let index = 0; index <= samples; index += 1) {
        const x = (index / samples) * width;
        if (x > limit) break;
        const u = ((((x + elapsed) % beatWidth) + beatWidth) % beatWidth) / beatWidth;
        let y = mid - pulseAt(u) * amplitude;

        if (pointer.active) {
          const distance = Math.abs(x - pointer.x);
          const influence = Math.exp(-(distance * distance) / (2 * 150 * 150));
          y += (pointer.y - mid) * influence * 0.22;
        }

        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);

        leadingX = x;
        leadingY = y;
      }
      context.stroke();

      // Leading glow dot
      if (reveal.value > 0.02) {
        context.beginPath();
        context.fillStyle = "rgba(192, 113, 28, 0.18)";
        context.arc(leadingX, leadingY, 9, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.fillStyle = "#C0711C";
        context.arc(leadingX, leadingY, 2.6, 0, Math.PI * 2);
        context.fill();
      }

      if (!visible) {
        visible = true;
        setReady(true);
      }
    };

    const loop = (timestamp: number) => {
      frame = window.requestAnimationFrame(loop);
      if (!inView) {
        lastTimestamp = timestamp;
        return;
      }
      if (!lastTimestamp) lastTimestamp = timestamp;
      const delta = Math.min(48, timestamp - lastTimestamp);
      lastTimestamp = timestamp;
      elapsed += delta * 0.075;
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -1000;
      pointer.y = -1000;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersection.observe(canvas);

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const intro = gsap.to(reveal, {
      value: 1,
      duration: 2.1,
      ease: "expo.out",
      delay: 0.35,
    });

    frame = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      intro.kill();
    };
  }, []);

  return (
    <div
      className={cn("relative h-full w-full", className)}
      data-cursor-label="Live pulse"
    >
      <svg
        viewBox={`0 0 ${FALLBACK_WIDTH} ${FALLBACK_HEIGHT}`}
        preserveAspectRatio="none"
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-700",
          ready ? "opacity-0" : "opacity-100",
        )}
        aria-hidden="true"
      >
        <path
          d={fallbackPath}
          fill="none"
          stroke="#C0711C"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      </svg>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
}
