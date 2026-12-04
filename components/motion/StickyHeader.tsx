"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { mainNav, type NavItem } from "@/lib/data/navigation";
import { cn, getClinicStatus, telHref, type ClinicStatus } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";

/**
 * Animation 5 — Sticky shrinking header + Animation 7 — animated mega dropdowns.
 * Height 96 → 68, blurred bone background and hairline after 20px, hides on scroll
 * down past 400px and returns on scroll up. Live open/closed status from clinic hours.
 */

function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const panelId = useId();

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => () => cancelClose(), []);

  const focusLink = (direction: 1 | -1) => {
    const links =
      panelRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-menu-link]");
    if (!links || links.length === 0) return;
    const currentIndex = Array.from(links).indexOf(
      document.activeElement as HTMLAnchorElement,
    );
    const next =
      currentIndex === -1
        ? direction === 1
          ? 0
          : links.length - 1
        : (currentIndex + direction + links.length) % links.length;
    links[next].focus();
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      if (event.key !== "Enter" && event.key !== " ") {
        event.preventDefault();
      }
      setOpen(true);
      window.setTimeout(() => focusLink(1), 60);
    }
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const onPanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusLink(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusLink(-1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  let staggerIndex = 0;

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onPointerEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onPointerLeave={scheduleClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <Link
        ref={triggerRef}
        href={item.href}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        onFocus={() => setOpen(true)}
        onKeyDown={onTriggerKeyDown}
        className="flex items-center gap-1.5 py-2 text-[13px] font-medium text-cream/80 transition-colors hover:text-mint"
      >
        {item.label}
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform duration-300",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </Link>

      <div
        id={panelId}
        ref={panelRef}
        role="group"
        aria-label={item.label}
        aria-hidden={!open}
        onKeyDown={onPanelKeyDown}
        className={cn(
          "absolute left-1/2 top-full z-50 w-[min(760px,calc(100vw-3rem))] -translate-x-1/2 pt-4",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        style={{
          clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
          transition: "clip-path 0.5s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div className="border border-ink/10 bg-paper p-7 shadow-lift">
          <div className="grid gap-8 md:grid-cols-3">
            {item.groups?.map((group) => (
              <div key={group.title}>
                <p className="eyebrow mb-4 text-ink-mute">{group.title}</p>
                <ul className="space-y-1">
                  {group.items.map((link) => {
                    const delay = 60 * staggerIndex;
                    staggerIndex += 1;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          data-menu-link
                          tabIndex={open ? 0 : -1}
                          className="group/item block rounded-xs px-2 py-2 transition-colors hover:bg-pine/[0.04]"
                          style={{
                            opacity: open ? 1 : 0,
                            transform: open ? "translateY(0)" : "translateY(6px)",
                            transition: `opacity 0.4s ease ${delay}ms, transform 0.4s cubic-bezier(0.16,1,0.3,1) ${delay}ms, background-color 0.2s ease`,
                          }}
                        >
                          <span className="flex items-center justify-between gap-3 font-display text-[0.95rem] font-medium text-ink group-hover/item:text-accent-text">
                            {link.label}
                            <ArrowRight
                              className="h-3 w-3 -translate-x-1 opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100"
                              aria-hidden="true"
                            />
                          </span>
                          {link.description ? (
                            <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-mute">
                              {link.description}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {item.footer ? (
            <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
              <Link
                href={item.footer.href}
                data-menu-link
                tabIndex={open ? 0 : -1}
                className="link-draw font-mono text-[10.5px] uppercase tracking-[0.13em] text-accent-text"
              >
                {item.footer.label}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                Open Mon–Sat
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StickyHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState<ClinicStatus | null>(null);
  const lastScroll = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (y > 400) setHidden(y > lastScroll.current + 2);
      else setHidden(false);
      lastScroll.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const update = () => setStatus(getClinicStatus());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.dataset.scrollLocked = "true";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      delete document.body.dataset.scrollLocked;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const compact = scrolled || menuOpen;

  return (
    <header
      className={cn(
        "animate-header-in fixed inset-x-0 top-0 z-50 transition-transform duration-500",
        hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <div
        className={cn(
          "on-dark border-b transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled || menuOpen
            ? "border-white/10 bg-forest/90 backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <div
          className={cn(
            "shell flex items-center justify-between gap-4 transition-[height] duration-500",
            compact ? "h-16 md:h-[68px]" : "h-20 md:h-24",
          )}
        >
          <Logo tone="light" />

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {mainNav.map((item) =>
              item.groups ? (
                <NavDropdown key={item.label} item={item} />
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className="py-2 text-[13px] font-medium text-cream/80 transition-colors hover:text-mint"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <div
              className="hidden min-w-[188px] items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-cream/60 2xl:flex"
              aria-live="polite"
              aria-atomic="true"
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  status?.isOpen ? "animate-pulse-dot bg-open" : "bg-ink/35",
                )}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">
                {status ? status.label : "Checking hours…"}
              </span>
            </div>

            <a
              href={telHref(clinic.phone)}
              className="link-draw hidden items-center gap-1.5 text-[12.5px] font-medium text-cream md:flex"
              aria-label={`Call the clinic at ${clinic.phone}`}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {clinic.phone}
            </a>

            <MagneticButton
              href="/book"
              size="sm"
              variant="light"
              className="hidden rounded-full sm:inline-flex"
            >
              Book a Visit
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-mint hover:text-mint lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile full-screen menu */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-forest text-cream transition-opacity duration-300 md:top-[68px] lg:hidden",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!menuOpen}
      >
        <div className="shell flex min-h-full flex-col py-6">
          <nav aria-label="Mobile" className="flex-1">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {[
                { label: "Home", href: "/" },
                { label: "All services", href: "/services" },
                { label: "Our doctors", href: "/doctors" },
                { label: "New patients", href: "/new-patients" },
                { label: "Insurance & billing", href: "/insurance-billing" },
                { label: "Patient portal", href: "/patient-portal" },
                { label: "Health journal", href: "/resources" },
                { label: "About", href: "/about" },
                { label: "Contact", href: "/contact" },
              ].map((link, index) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-4 font-display text-2xl text-cream"
                    style={{
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "translateY(0)" : "translateY(10px)",
                      transition: `opacity .45s ease ${index * 45}ms, transform .45s cubic-bezier(.16,1,.3,1) ${index * 45}ms`,
                    }}
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 text-cream/50" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 space-y-3 pb-6">
            <MagneticButton
              href="/book"
              fullWidth
              variant="light"
              className="rounded-full"
              onClick={() => setMenuOpen(false)}
            >
              Book a Visit
            </MagneticButton>
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.1em] text-cream/70">
              <a href={telHref(clinic.phone)} className="link-draw">
                {clinic.phone}
              </a>
              <span>{clinic.hours.mon_fri}</span>
            </div>
            <p className="text-[12px] text-cream/50">
              If this is a medical emergency, call 911.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
