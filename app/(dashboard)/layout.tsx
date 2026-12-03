import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { clinic, pendingApprovals } from "@/lib/db/repo";
import { clinicNow, getDb } from "@/lib/db/mock-store";
import { ensureAgentBootstrap } from "@/lib/agents/bootstrap";
import { DEMO_MODE } from "@/lib/env";
import { Logo } from "@/components/ui/Logo";
import { DashboardRail } from "@/components/dashboard/DashboardRail";
import { DemoClock } from "@/components/dashboard/DemoClock";
import { PatientSearch } from "@/components/dashboard/PatientSearch";
import { logout } from "@/app/login/actions";

export const metadata: Metadata = {
  title: { default: "Staff console", template: "%s · Northfield Staff" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = requireSession();
  await ensureAgentBootstrap();

  const clinicRow = clinic();
  const pending = pendingApprovals().length;
  const offsetMs = getDb().demo_state[0]?.offset_ms ?? 0;

  return (
    <div className="min-h-dvh bg-bone">
      <div className="demo-banner flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
          Demo environment. Fake patient data only.
        </span>
        <span className="hidden text-bone/60 sm:inline">
          No clinical decisions · Human approval · Full audit trail
        </span>
      </div>

      <header className="sticky top-0 z-40 border-b border-ink/15 bg-bone/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5">
          <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="Northfield staff console">
            <Logo />
            <span className="hidden border-l border-ink/15 pl-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute lg:inline">
              Staff console
            </span>
          </Link>

          <span className="hidden text-[12px] text-ink-soft xl:inline">{clinicRow.name}</span>

          <div className="ml-auto flex w-full items-center gap-3 sm:w-auto">
            <PatientSearch />
            <span className="hidden text-right sm:block">
              <span className="block text-[12px] leading-tight text-ink">{session.name}</span>
              <span className="dash-label">{ROLE_LABELS[session.role]}</span>
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 border border-ink/15 px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/40 hover:text-ink"
              >
                <LogOut className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-2 border-t border-ink/10 px-4 py-1.5">
          <DemoClock
            initialIso={clinicNow().toISOString()}
            offsetMs={offsetMs}
            owner={session.role === "owner"}
            demo={DEMO_MODE}
          />
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute md:inline">
            {pending} awaiting approval
          </span>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1560px]">
        <aside className="hidden w-56 shrink-0 border-r border-ink/10 md:block">
          <div className="sticky top-[108px]">
            <DashboardRail role={session.role} pending={pending} />
          </div>
        </aside>
        <main id="main-content" className="min-w-0 flex-1 px-4 pb-24 pt-4 md:px-6 md:pt-6">
          <div className="mb-3 md:hidden">
            <DashboardRail role={session.role} pending={pending} />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
