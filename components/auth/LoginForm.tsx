"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { loginAsDemo, loginWithPassword } from "@/app/login/actions";
import type { Role } from "@/lib/db/types";
import { cn } from "@/lib/utils";

const ROLE_HINT: Record<Role, string> = {
  owner: "Everything, including agent settings",
  clinician: "Clinical queues, routing rules",
  front_desk: "Schedule, approvals, outbox",
  billing: "Revenue and billing only",
};

const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  clinician: "Clinician",
  front_desk: "Front desk",
  billing: "Billing",
};

export function LoginForm({
  staff,
  demo,
  error,
  next,
}: {
  staff: Array<{ role: Role; name: string; email: string }>;
  demo: boolean;
  error: boolean;
  next: string;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  return (
    <div>
      <h2 className="text-heading text-ink">Sign in to the staff console</h2>
      <p className="mt-1.5 text-small text-ink-mute">
        Demo accounts are one click. No password typing needed.
      </p>

      {error ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 border border-[#a3341f]/30 bg-[#fdf5f3] px-3 py-2 text-small text-[#972c18]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          That email and password did not match a demo account. Try a one-click account below.
        </p>
      ) : null}

      {demo ? (
        <div className="mt-5 space-y-2">
          {staff.map((person) => (
            <form
              key={person.role}
              action={loginAsDemo}
              onSubmit={() => setBusy(person.role)}
            >
              <input type="hidden" name="role" value={person.role} />
              <button
                type="submit"
                disabled={busy !== null}
                className={cn(
                  "group flex w-full items-center justify-between gap-3 border border-ink/15 bg-paper px-3.5 py-3 text-left transition-colors hover:border-ink/40 hover:bg-white disabled:opacity-60",
                )}
              >
                <span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-text">
                      {ROLE_LABEL[person.role]}
                    </span>
                    <span className="text-small text-ink">{person.name}</span>
                  </span>
                  <span className="mt-0.5 block text-[12px] text-ink-mute">
                    {ROLE_HINT[person.role]}
                  </span>
                </span>
                {busy === person.role ? (
                  <Loader2 className="h-4 w-4 animate-spin text-ink-mute" aria-hidden="true" />
                ) : (
                  <ArrowRight
                    className="h-4 w-4 text-ink-mute transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                )}
              </button>
            </form>
          ))}
        </div>
      ) : null}

      <form action={loginWithPassword} className="mt-6 space-y-3 border-t border-ink/10 pt-5">
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="email" className="field-label">
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className="field-input"
            placeholder="you@northfield.example"
          />
        </div>
        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="field-input"
            placeholder="••••••••••"
          />
        </div>
        <button
          type="submit"
          className="btn-wipe inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm bg-pine px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-bone hover:bg-pine-deep"
        >
          Sign in <ArrowRight className="btn-arrow h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <p className="text-[11px] leading-relaxed text-ink-mute">
          Demo passwords live in <code className="readout">.env.example</code>. Production uses
          Supabase Auth — this form is the demo seam.
        </p>
      </form>
    </div>
  );
}
