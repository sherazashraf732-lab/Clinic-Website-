"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-[34px] items-center gap-1.5 border border-ink/20 px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/50 hover:text-ink print:hidden"
    >
      <Printer className="h-3 w-3" aria-hidden="true" />
      Print
    </button>
  );
}
