import { formatClock } from "@/lib/agents/clock";

export function money(cents: number, options: { cents?: boolean } = {}): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: options.cents ? 2 : 0,
    minimumFractionDigits: options.cents ? 2 : 0,
  }).format(cents / 100);
}

export function dayLabel(iso: string, timezone = "America/Chicago"): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function timeLabel(iso: string, timezone = "America/Chicago"): string {
  return formatClock(new Date(iso), timezone);
}

export function dateTimeLabel(iso: string, timezone = "America/Chicago"): string {
  return `${dayLabel(iso, timezone)} · ${timeLabel(iso, timezone)}`;
}

export function relative(iso: string, now: Date): string {
  const diff = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (Math.abs(diff) < 1) return "just now";
  if (diff < 60) return `${diff}m ago`;
  if (diff < 60 * 24) return `${Math.round(diff / 60)}h ago`;
  const days = Math.round(diff / (60 * 24));
  return `${days}d ago`;
}

/**
 * Human due label: past → "overdue 4h", future → "due in 4h".
 * Minutes under an hour, hours under two days, then days.
 */
export function dueLabel(iso: string, now: Date): string {
  const diff = Math.round((new Date(iso).getTime() - now.getTime()) / 60_000);
  const abs = Math.abs(diff);
  if (abs < 1) return "due now";
  const span =
    abs < 60
      ? `${Math.round(abs)}m`
      : abs < 60 * 48
        ? `${Math.round(abs / 60)}h`
        : `${Math.round(abs / (60 * 24))}d`;
  return diff < 0 ? `overdue ${span}` : `due in ${span}`;
}

export function humanKind(kind: string): string {
  return kind.replaceAll("_", " ");
}

export function titleCase(value: string): string {
  return value
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
