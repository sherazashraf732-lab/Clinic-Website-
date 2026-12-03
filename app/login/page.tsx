import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { getSession } from "@/lib/auth/server";
import { getDb } from "@/lib/db/mock-store";
import { DEMO_MODE } from "@/lib/env";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; next?: string };
}) {
  if (getSession()) redirect("/dashboard");

  const staff = getDb().profiles.map((profile) => ({
    role: profile.role,
    name: profile.full_name,
    email: profile.email,
  }));

  return (
    <main className="grid-paper min-h-dvh bg-bone">
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-6 py-6 md:px-10">
        <header className="flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="link-draw font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Back to the clinic site
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-14 py-10 lg:grid-cols-[1.05fr_0.95fr]">
          <section>
            <p className="eyebrow">Northfield Agents · staff console</p>
            <h1 className="mt-4 max-w-xl text-display-m text-ink">
              Five agents keep the week from slipping. You keep the decisions.
            </h1>
            <p className="mt-5 max-w-md text-body text-ink-soft">
              Every message, referral chase and billing correction waits for a person. The agents
              only find, draft and track.
            </p>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-5 border-t border-ink/10 pt-6">
              {[
                ["No clinical decisions", "Detection is rule-based code over dates and statuses."],
                ["Human approval", "Anything leaving the clinic waits in the inbox."],
                ["Audit everything", "Every run, finding and decision is written down."],
                ["Demo data only", "Fake patients, 555 numbers, example.com."],
              ].map(([title, body]) => (
                <div key={title}>
                  <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-pine">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {title}
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{body}</dd>
                </div>
              ))}
            </dl>

            <svg
              viewBox="0 0 520 40"
              className="mt-10 h-10 w-full max-w-md text-accent"
              aria-hidden="true"
              fill="none"
            >
              <path
                d="M0 26h70l8-14 7 22 8-8h58l10-18 9 26 8-8h55l7-10 7 14h60l9-20 9 26 8-6h60l7-8 8 12h60"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </section>

          <section className="dash-panel p-6 sm:p-8">
            <LoginForm
              demo={DEMO_MODE}
              staff={staff}
              error={searchParams.error === "1"}
              next={searchParams.next ?? "/dashboard"}
            />
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          <span>Demo environment · fake patient data only</span>
          <span>(512) 555-0142 · Austin, TX</span>
        </footer>
      </div>
    </main>
  );
}
