import { cn } from "@/lib/utils";

/**
 * The pulse trace used as a section divider and page motif.
 * Purely decorative; hidden from assistive technology.
 */
export function TraceDivider({
  tone = "dark",
  className,
  animate = false,
}: {
  tone?: "dark" | "light";
  className?: string;
  animate?: boolean;
}) {
  return (
    <div className={cn("w-full overflow-hidden", className)} aria-hidden="true">
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="h-6 w-full"
        fill="none"
      >
        <path
          d="M0 15h180l8-9 10 19 8-9h84l6-3 6 6h76l10-6 14 12 10-6h110l8-10 12 22 8-12h96l7-4 9 8h120l9-12 12 24 9-12h88l8 8 8-8h140l6-6 8 12 6-6h110"
          stroke={tone === "dark" ? "rgba(15,26,23,0.22)" : "rgba(244,243,236,0.28)"}
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animate ? "animate-trace" : undefined}
          strokeDasharray={animate ? "1200" : undefined}
        />
        <path d="M0 15h600" stroke="#C0711C" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
