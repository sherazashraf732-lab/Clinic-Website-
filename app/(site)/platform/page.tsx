import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ApprovalsWalkthrough } from "@/components/platform/ApprovalsWalkthrough";
import { agentGroups, platformAgents, safetyPillars } from "@/lib/data/platform";
import { TraceDivider } from "@/components/ui/TraceDivider";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Northfield Agents — AI agents for clinic staff",
  description:
    "Five AI agents that close the loops in a primary care clinic: scheduling, the patient journey, no-shows, revenue leaks and the owner's morning summary. A person approves everything that leaves.",
  alternates: { canonical: "/platform" },
};

export default function PlatformPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ name: "For clinics", href: "/platform" }]}
        eyebrow="For clinics · our AI agents"
        title="No patient falls through the cracks."
        description="Northfield Agents sits beside your EHR and watches the administrative loops nobody has time to chase: the missing lab, the unreviewed result, the empty slot, the invoice that never got created."
      />

      <section className="shell pb-14">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <div className="dash-panel grid-paper-fine p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">
                  <span className="h-1 w-1 rounded-full bg-accent" /> Live in demo
                </Badge>
                <Badge>5 agents</Badge>
                <Badge>Demo data only</Badge>
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
                The promise
              </p>
              <p className="mt-2 max-w-xl text-[1.35rem] leading-[1.35] text-ink">
                Every administrative loop has an owner, a deadline and an audit trail — without asking
                a clinician to remember it.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/10 pt-4 sm:grid-cols-4">
                {[
                  ["5", "agents"],
                  ["4", "staff roles"],
                  ["0", "clinical decisions"],
                  ["100%", "audited"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <span className="readout block text-[1.5rem] leading-none text-ink">{value}</span>
                    <span className="dash-label mt-1 block">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full flex-col justify-between border border-ink/15 bg-pine p-5 text-bone sm:p-7">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-bone/60">
                  Doctor stays in control
                </p>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-bone/90">
                  The agents find and draft. A person approves. No diagnosis, no result
                  interpretation, no medication suggestion — ever.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button href="/platform/book-demo" variant="light" size="sm">
                  Book a demo
                </Button>
                <Link
                  href="/platform/security"
                  className="link-draw font-mono text-[10px] uppercase tracking-[0.12em] text-bone/80"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Security approach
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <TraceDivider />

      <section className="shell section-sm">
        <SectionHeading
          eyebrow="The work"
          title="Four groups, five agents."
          body="Each agent owns an administrative loop. They share one database, one approval inbox and one audit log."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {agentGroups.map((group) => (
            <Reveal key={group.name}>
              <div className="h-full border border-ink/15 bg-paper p-5">
                <p className="dash-label">{group.name}</p>
                <p className="mt-1 text-[13px] text-ink-mute">{group.description}</p>
                <ul className="mt-4 space-y-2">
                  {platformAgents
                    .filter((agent) => group.agents.includes(agent.slug as never))
                    .map((agent) => (
                      <li key={agent.slug}>
                        <Link
                          href={`/platform/agents/${agent.slug}`}
                          className="group flex items-start gap-2 border-t border-ink/10 pt-2"
                        >
                          <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13.5px] text-ink group-hover:text-accent-text">
                              {agent.name}
                            </span>
                            <span className="block text-[11.5px] text-ink-mute">{agent.promise}</span>
                          </span>
                          <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-ink/30 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-paper py-section-sm">
        <div className="shell">
          <SectionHeading
            eyebrow="Walkthrough"
            title="What approval actually looks like."
            body="Every item shows why it exists, exactly what will happen, and waits for one of four keys: approve, edit, reject or move on."
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <ApprovalsWalkthrough />
            <div className="space-y-4">
              {safetyPillars.slice(0, 3).map((pillar) => (
                <div key={pillar.title} className="border-l-2 border-l-accent pl-3">
                  <p className="text-[13px] font-medium text-ink">{pillar.title}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-mute">{pillar.body}</p>
                </div>
              ))}
              <Button href="/platform/book-demo" size="sm" variant="secondary">
                See it on your clinic&apos;s week
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section-sm">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <SectionHeading
            eyebrow="Why now"
            title="The clinic does not need another dashboard. It needs the loop closed."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["A missing lab", "Ordered, sent, expected in three days. Eleven days later, nobody knows."],
              ["A result in a queue", "Received on Friday. Still unreviewed on Wednesday."],
              ["An empty 2:20 slot", "A cancellation, and a waitlist nobody calls."],
              ["An unbilled visit", "A completed new-patient visit with no invoice."],
            ].map(([title, body]) => (
              <div key={title} className="border border-ink/15 bg-paper p-4">
                <p className="text-[13px] font-medium text-ink">{title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-mute">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-pine py-section-sm text-bone">
        <div className="shell flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-bone/55">
              Demo takes seven minutes
            </p>
            <h2 className="mt-2 max-w-xl text-display-m text-bone">
              Watch a week of clinic work in one sitting.
            </h2>
            <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-bone/70">
              Fake patients, planted problems, four logins, a time-travel control and a simulated
              phone. No real data, no vendor account, no risk.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/platform/book-demo" variant="light">
              Book a demo
            </Button>
            <Link
              href="/login"
              className={cn(
                "link-draw inline-flex min-h-[48px] items-center font-mono text-[10px] uppercase tracking-[0.12em] text-bone/75",
              )}
            >
              Open the demo console <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
