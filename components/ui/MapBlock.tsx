import { ArrowUpRight, MapPin } from "lucide-react";
import { cn, directionsUrl, fullAddress } from "@/lib/utils";
import { clinic } from "@/lib/data/clinic";

/**
 * Static, hand-drawn map block. No third-party tiles, no cookies, no layout shift.
 * TODO(content): optionally swap for a real static map image.
 */
export function MapBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-ink/12 bg-[#E7E7DC]",
        className,
      )}
    >
      <svg
        viewBox="0 0 640 440"
        className="h-full w-full"
        role="img"
        aria-label={`Illustrated map showing ${clinic.name} on North Lamar Boulevard at West 45th Street, Austin, Texas`}
      >
        <rect width="640" height="440" fill="#E7E7DC" />

        {/* city blocks */}
        <g fill="#DEDCD0">
          <rect x="20" y="20" width="140" height="110" />
          <rect x="20" y="170" width="140" height="110" />
          <rect x="20" y="320" width="140" height="100" />
          <rect x="210" y="20" width="230" height="110" />
          <rect x="210" y="170" width="105" height="110" />
          <rect x="335" y="170" width="105" height="110" />
          <rect x="210" y="320" width="230" height="100" />
          <rect x="480" y="20" width="140" height="110" />
          <rect x="480" y="170" width="140" height="110" />
          <rect x="480" y="320" width="140" height="100" />
        </g>

        {/* park */}
        <rect x="210" y="20" width="230" height="110" fill="#CFD9CE" />
        <g stroke="#A9B9AC" strokeWidth="1" fill="none">
          <path d="M225 45h60M225 70h120M300 95h70" />
        </g>
        <text
          x="222"
          y="112"
          fontFamily="monospace"
          fontSize="9"
          fill="#6F8579"
          letterSpacing="2"
        >
          SEIDER SPRINGS PARK
        </text>

        {/* minor roads */}
        <g stroke="#FAF9F4" strokeWidth="9">
          <path d="M180 0v440" />
          <path d="M470 0v440" />
          <path d="M0 150h640" />
          <path d="M0 300h640" />
          <path d="M0 60h640" strokeWidth="5" />
          <path d="M0 385h640" strokeWidth="5" />
          <path d="M90 0v440" strokeWidth="5" />
          <path d="M555 0v440" strokeWidth="5" />
        </g>

        {/* North Lamar Blvd — the main road */}
        <path d="M180 0v440" stroke="#FAF9F4" strokeWidth="24" />
        <path d="M180 0v440" stroke="#D8D5C6" strokeWidth="1" strokeDasharray="8 8" />
        <text
          x="196"
          y="420"
          fontFamily="monospace"
          fontSize="9"
          fill="#6B7A73"
          letterSpacing="1.5"
          transform="rotate(-90 196 420)"
        >
          N LAMAR BLVD
        </text>
        <text
          x="300"
          y="144"
          fontFamily="monospace"
          fontSize="9"
          fill="#6B7A73"
          letterSpacing="1.5"
        >
          W 45TH ST
        </text>
        <text
          x="300"
          y="294"
          fontFamily="monospace"
          fontSize="9"
          fill="#6B7A73"
          letterSpacing="1.5"
        >
          W 47TH ST
        </text>

        {/* walking route from the garage */}
        <path
          d="M455 360 Q360 355 300 320 T214 168"
          fill="none"
          stroke="#5EE6A0"
          strokeWidth="1.6"
          strokeDasharray="4 5"
        />

        {/* clinic marker */}
        <g>
          <circle cx="214" cy="168" r="26" fill="#5EE6A0" opacity="0.12" />
          <circle cx="214" cy="168" r="15" fill="#5EE6A0" opacity="0.2" />
          <circle
            cx="214"
            cy="168"
            r="6"
            fill="#5EE6A0"
            stroke="#FAF9F4"
            strokeWidth="2"
          />
          <rect x="228" y="132" width="176" height="34" fill="#0E2A22" />
          <text
            x="240"
            y="147"
            fontFamily="monospace"
            fontSize="8"
            fill="#C7D3C9"
            letterSpacing="1.2"
          >
            NORTHFIELD FAMILY MEDICINE
          </text>
          <text
            x="240"
            y="159"
            fontFamily="monospace"
            fontSize="7.5"
            fill="#9CB0A4"
            letterSpacing="0.8"
          >
            SUITE 200 · LEVEL 2
          </text>
        </g>

        {/* compass + scale */}
        <g fontFamily="monospace" fontSize="9" fill="#6B7A73">
          <path d="M596 46l6-16 6 16" fill="none" stroke="#6B7A73" strokeWidth="1" />
          <text x="598" y="62">
            N
          </text>
          <path d="M20 412h52" stroke="#6B7A73" strokeWidth="1" />
          <path d="M20 408v8M72 408v8" stroke="#6B7A73" strokeWidth="1" />
          <text x="20" y="404" fontSize="7.5">
            200 M
          </text>
        </g>
      </svg>

      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-ink/12 bg-paper/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-start gap-2">
          <MapPin
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-text"
            aria-hidden="true"
          />
          <p className="text-[12px] leading-snug text-ink-soft">
            <span className="block font-medium text-ink">{clinic.address.street}</span>
            {fullAddress().split(", ").slice(1).join(", ")}
          </p>
        </div>
        <a
          href={directionsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="link-draw inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink"
        >
          Get directions
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
