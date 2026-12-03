"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { announcement } from "@/lib/data/clinic";

const STORAGE_KEY = "northfield:announcement-dismissed";

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      setDismissed(stored === announcement.id);
    } catch {
      setDismissed(false);
    }
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, announcement.id);
    } catch {
      /* private mode — dismissal simply does not persist */
    }
  };

  if (dismissed) return null;

  return (
    <div className="relative z-10 border-b border-pine/15 bg-pine-deep text-bone">
      <div className="shell flex items-center gap-4 py-2.5">
        <span className="hidden shrink-0 rounded-full border border-bone/25 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-bone/75 sm:inline-flex">
          {announcement.label}
        </span>
        <p className="flex-1 text-[12.5px] leading-snug text-bone/85">
          {announcement.message}
        </p>
        <Link
          href={announcement.href}
          className="link-draw hidden shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.11em] text-accent-soft sm:inline-flex"
        >
          {announcement.cta}
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-bone/60 transition-colors hover:bg-bone/10 hover:text-bone"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
