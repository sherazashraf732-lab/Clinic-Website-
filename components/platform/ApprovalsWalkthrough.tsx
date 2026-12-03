"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Check, Clock3, MessageSquare } from "lucide-react";

const STEPS = [
  {
    agent: "Journey Detective",
    finding: "Lab result received 3 business days ago, not reviewed. Lab flag: abnormal.",
    preview: "Task to Dr. Rao: review the received result. No result text is shown.",
    decision: "Approved",
    outcome: "Task created",
  },
  {
    agent: "No-Show Recovery",
    finding: "Maria G. missed the 9:20 visit. Two open slots with Dr. Ortiz this week.",
    preview: "SMS: We missed you today. Would another time work? 1) Wed 10:40 2) Thu 2:20. Reply STOP to opt out.",
    decision: "Edited, then approved",
    outcome: "Queued for 8:00 AM",
  },
  {
    agent: "Patient Journey Detective",
    finding: "Referral to Austin Cardiology sent 12 days ago, still not scheduled.",
    preview: "Email to referrals@example.com: status request for the referral sent on the 14th.",
    decision: "Approved",
    outcome: "Sent to outbox",
  },
];

/**
 * A tiny GSAP walkthrough of the approvals inbox: each row lights up in turn,
 * then the status changes. Fully static without JavaScript and instant under
 * prefers-reduced-motion.
 */
export function ApprovalsWalkthrough() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      gsap.set(rows, { opacity: 0.35 });
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: scope.current, start: "top 75%", once: true },
        defaults: { ease: "power2.out" },
      });
      rows.forEach((row) => {
        const status = row.querySelector("[data-status]");
        timeline
          .to(row, { opacity: 1, duration: 0.25 })
          .fromTo(status, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35 }, "+=0.35")
          .to(row, { opacity: 0.35, duration: 0.2 }, "+=0.9");
      });
      timeline.to(rows, { opacity: 1, duration: 0.3 });
    },
    { scope },
  );

  return (
    <div ref={scope} className="border border-ink/15 bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-3.5 py-2">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
          Approvals inbox · 3 waiting
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-accent-text">
          A person decides
        </span>
      </div>
      <ul>
        {STEPS.map((step, index) => (
          <li
            key={step.finding}
            data-row
            className="border-b border-ink/10 px-3.5 py-3 last:border-0"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                {step.agent}
              </span>
              <span data-status className="ml-auto inline-flex items-center gap-1 text-open opacity-100">
                <Check className="h-3 w-3" aria-hidden="true" />
                <span className="font-mono text-[9px] uppercase tracking-[0.08em]">
                  {step.decision} · {step.outcome}
                </span>
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-snug text-ink">{step.finding}</p>
            <p className="mt-1.5 border-l border-l-ink/20 pl-2 text-[11px] leading-relaxed text-ink-mute">
              {step.preview}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2 text-[9.5px] uppercase tracking-[0.08em] text-ink/40">
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-2.5 w-2.5" aria-hidden="true" /> why it exists
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-2.5 w-2.5" aria-hidden="true" /> exactly what happens
              </span>
              <span className="ml-auto">step {index + 1} / 3</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-ink/10 px-3.5 py-2 text-[10.5px] text-ink-mute">
        Nothing leaves the clinic until a staff member approves or edits it. Every decision is
        audited.
      </p>
    </div>
  );
}
