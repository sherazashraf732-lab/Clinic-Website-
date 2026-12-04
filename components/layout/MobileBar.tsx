import Link from "next/link";
import { CalendarCheck, MapPin, Phone } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { directionsUrl, telHref } from "@/lib/utils";

/** Sticky mobile action bar: Call · Book · Directions. Hidden from lg up. */
export function MobileBar() {
  return (
    <div
      className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-forest/95 pb-[env(safe-area-inset-bottom)] text-cream backdrop-blur-md lg:hidden"
      aria-label="Quick actions"
    >
      <div className="grid grid-cols-3">
        <a
          href={telHref(clinic.phone)}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 border-r border-white/10 text-cream/85 transition-colors active:bg-forest-900"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em]">Call</span>
        </a>
        <Link
          href="/book"
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 border-r border-white/10 bg-mint text-forest transition-colors active:bg-mint-soft"
        >
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em]">Book</span>
        </Link>
        <a
          href={directionsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 text-cream/85 transition-colors active:bg-forest-900"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em]">
            Directions
          </span>
        </a>
      </div>
    </div>
  );
}
