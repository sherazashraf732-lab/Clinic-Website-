import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "light" | "quiet" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "btn-wipe inline-flex items-center justify-center gap-2.5 rounded-full font-mono uppercase tracking-[0.13em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-55";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-pine text-bone hover:bg-pine-deep",
  secondary: "border border-ink/25 text-ink hover:border-ink hover:bg-ink/[0.03]",
  light: "bg-bone text-ink hover:bg-white",
  quiet: "text-ink hover:text-accent-text",
  accent: "bg-accent text-bone hover:bg-[#a75f14]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 text-[10px]",
  md: "min-h-[48px] px-5 text-[11px]",
  lg: "min-h-[56px] px-7 text-[11.5px]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  external?: boolean;
  download?: string;
  showArrow?: boolean;
  ariaLabel?: string;
  "aria-live"?: "polite" | "assertive";
}

export function Button({
  children,
  href,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  className,
  fullWidth,
  disabled,
  loading,
  external,
  download,
  showArrow = true,
  ariaLabel,
}: ButtonProps) {
  const classes = buttonClasses({ variant, size, className: cn(fullWidth && "w-full") });
  const arrow = showArrow ? (
    external ? (
      <ArrowUpRight className="btn-arrow h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    ) : (
      <ArrowRight className="btn-arrow h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    )
  ) : null;

  if (href) {
    const isExternal = external ?? /^(https?:|tel:|mailto:|sms:)/.test(href);
    if (isExternal) {
      return (
        <a
          href={href}
          className={classes}
          aria-label={ariaLabel}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...(download ? { download } : {})}
        >
          <span>{children}</span>
          {arrow}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        <span>{children}</span>
        {arrow}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={classes}
    >
      {loading ? (
        <span
          className="mr-1 h-3.5 w-3.5 animate-spin rounded-full border border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : null}
      <span>{children}</span>
      {loading ? null : arrow}
    </button>
  );
}
