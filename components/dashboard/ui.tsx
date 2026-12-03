import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Severity } from "@/lib/db/types";
import { humanKind } from "@/lib/dashboard/format";

export function DashHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-3">
      <div>
        {eyebrow ? <p className="dash-label">{eyebrow}</p> : null}
        <h1 className="mt-1 text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-mute">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone = "default",
  href,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "default" | "accent" | "open" | "urgent";
  href?: string;
}) {
  const tones = {
    default: "text-ink",
    accent: "text-accent-text",
    open: "text-open",
    urgent: "text-[#972c18]",
  } as const;
  const body = (
    <>
      <span className="dash-label block">{label}</span>
      <span className={cn("readout mt-1 block text-[1.65rem] leading-none", tones[tone])}>
        {value}
      </span>
      {sub ? <span className="mt-1.5 block text-[11.5px] leading-snug text-ink-mute">{sub}</span> : null}
    </>
  );
  if (href) {
    return (
      <a href={href} className="dash-panel block p-3.5 transition-colors hover:border-ink/30">
        {body}
      </a>
    );
  }
  return <div className="dash-panel p-3.5">{body}</div>;
}

export function Panel({
  title,
  action,
  children,
  className,
  label,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <section className={cn("dash-panel", className)}>
      {title ? (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-3.5 py-2.5">
          <h2 className="dash-label text-ink-soft">{title}</h2>
          {action}
        </header>
      ) : null}
      {label ? <p className="sr-only">{label}</p> : null}
      <div className="p-3.5">{children}</div>
    </section>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const labels: Record<Severity, string> = {
    urgent: "Urgent",
    high: "High",
    warn: "Warn",
    info: "Info",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.1em]",
        `severity-${severity}`,
      )}
    >
      {labels[severity]}
    </span>
  );
}

export function KindBadge({ kind }: { kind: string }) {
  return (
    <span className="inline-flex items-center border border-ink/15 px-1.5 py-0.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.08em] text-ink-mute">
      {humanKind(kind)}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="border border-dashed border-ink/20 px-3 py-6 text-center text-[12.5px] text-ink-mute">
      {children}
    </p>
  );
}

/** Small inline ECG trace used as a section marker. */
export function MiniTrace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 16" className={cn("h-4 w-24 text-accent", className)} fill="none" aria-hidden="true">
      <path
        d="M0 10h18l3-5 4 9 3-4h20l3-6 4 9 3-3h20l3-4 3 6h16"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
