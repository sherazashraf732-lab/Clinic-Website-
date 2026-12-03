"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Gauge,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Route,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wallet,
} from "lucide-react";
import type { Role } from "@/lib/db/types";
import { ROLE_PAGES } from "@/lib/auth/roles";

const ITEMS = [
  { key: "today", href: "/dashboard", label: "Today", icon: LayoutDashboard },
  { key: "approvals", href: "/dashboard/approvals", label: "Approvals", icon: Inbox },
  { key: "journeys", href: "/dashboard/journeys", label: "Journeys", icon: Route },
  { key: "patients", href: "/dashboard/patients", label: "Patients", icon: Users },
  { key: "appointments", href: "/dashboard/appointments", label: "Appointments", icon: CalendarDays },
  { key: "no-shows", href: "/dashboard/no-shows", label: "No-shows", icon: Activity },
  { key: "revenue", href: "/dashboard/revenue", label: "Revenue", icon: Receipt },
  { key: "summary", href: "/dashboard/summary", label: "Owner summary", icon: Gauge },
  { key: "outbox", href: "/dashboard/outbox", label: "Outbox", icon: MessageSquare },
  { key: "agents", href: "/dashboard/agents", label: "Agents", icon: Wallet },
  { key: "templates", href: "/dashboard/templates", label: "Templates", icon: FileText },
  { key: "rules", href: "/dashboard/rules", label: "Routing rules", icon: SlidersHorizontal },
  { key: "audit", href: "/dashboard/audit", label: "Audit log", icon: ShieldCheck },
  { key: "settings", href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export function DashboardRail({
  role,
  pending,
}: {
  role: Role;
  pending: number;
}) {
  const pathname = usePathname();
  const allowed = ROLE_PAGES[role];
  const items = ITEMS.filter((item) => allowed.includes(item.key));

  return (
    <nav aria-label="Staff console" className="py-4">
      <p className="dash-label px-3 pb-2">Workspace</p>
      <div className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-col lg:overflow-visible lg:px-0">
        {items.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              data-active={active}
              aria-current={active ? "page" : undefined}
              className="rail-link shrink-0 lg:shrink"
            >
              <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {item.label}
              </span>
              {item.key === "approvals" && pending > 0 ? (
                <span className="readout rounded-sm bg-accent px-1.5 py-0.5 text-[10px] leading-none text-bone">
                  {pending}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
      <div className="mt-4 border-t border-ink/10 px-3 pt-3">
        <Link
          href="/platform"
          className="inline-flex items-center gap-1.5 text-[11px] text-ink-mute hover:text-accent-text"
        >
          <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
          Sales site for clinics
        </Link>
      </div>
    </nav>
  );
}
