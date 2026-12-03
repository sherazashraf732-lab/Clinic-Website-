"use client";

import { AlertTriangle, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SuccessCheck({ label = "Done" }: { label?: string }) {
  return (
    <span
      className="relative grid h-12 w-12 place-items-center rounded-full border border-open/30 bg-open/[0.08]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
        <path
          d="M5 12.5l4.2 4.2L19 7"
          stroke="#2F7D5B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="32"
          strokeDashoffset="0"
          className="animate-check-draw"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function FormSuccess({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border border-open/25 bg-open/[0.05] p-5 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <SuccessCheck />
        <div>
          <p className="font-display text-lg font-semibold text-ink">{title}</p>
          <p className="mt-1.5 max-w-prose text-small text-ink-soft">{message}</p>
          {children ? <div className="mt-4">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function FormError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="border border-[#A3341F]/25 bg-[#A3341F]/[0.05] p-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-[#972C18]"
          aria-hidden="true"
        />
        <div className="text-small">
          <p className="font-medium text-[#8A2A17]">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink underline underline-offset-4 hover:text-accent-text"
            >
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function SubmitRow({
  loading,
  children,
  note,
}: {
  loading: boolean;
  children: React.ReactNode;
  note?: string;
}) {
  return (
    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <div>{children}</div>
      {note ? (
        <p className="max-w-xs text-[12px] leading-snug text-ink-mute">{note}</p>
      ) : null}
    </div>
  );
}

export { Button };
