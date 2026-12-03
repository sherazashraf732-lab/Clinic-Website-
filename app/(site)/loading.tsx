import { LogoMark } from "@/components/ui/Logo";

/** Route loading state built from the concept: the trace draws while you wait. */
export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 bg-bone px-6">
      <LogoMark className="h-10 w-10" />
      <svg viewBox="0 0 240 40" className="h-10 w-56" fill="none" aria-hidden="true">
        <path
          d="M0 22h52l6-3 6 8 6-16 7 24 7-15h40l6-2 6 5 6-5h42l7-4 6 10 6-7h34"
          stroke="#C0711C"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="400"
          className="animate-trace"
        />
      </svg>
      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-mute">
        Loading the next page
      </p>
      <span className="sr-only" role="status">
        Loading
      </span>
    </div>
  );
}
