import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { comingAgents, platformAgents } from "@/lib/data/platform";

export const metadata: Metadata = {
  title: "The five agents",
  description:
    "Smart Scheduler, Patient Journey Detective, No-Show Recovery, Revenue Leak Detective and the Owner Daily Summary. What each one watches and what it never does.",
  alternates: { canonical: "/platform/agents" },
};

export default function AgentsHubPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: "For clinics", href: "/platform" },
          { name: "Agents", href: "/platform/agents" },
        ]}
        eyebrow="Agent hub"
        title="Five agents. One approval inbox."
        description="Each agent owns one administrative loop. Detection is deterministic; anything that leaves the clinic becomes an approval. All five are live in the demo."
      />

      <section className="shell section-sm">
        <ul className="space-y-3">
          {platformAgents.map((agent, index) => (
            <Reveal key={agent.slug} delay={index * 0.05}>
              <li className="border border-ink/15 bg-paper">
                <Link href={`/platform/agents/${agent.slug}`} className="group grid gap-4 p-5 md:grid-cols-[auto_1fr_auto] md:items-center">
                  <div className="readout text-[2rem] leading-none text-ink/20">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[1.15rem] text-ink group-hover:text-accent-text">
                        {agent.name}
                      </h2>
                      <Badge tone="open">
                        <span className="h-1 w-1 rounded-full bg-open" /> {agent.status}
                      </Badge>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
                        {agent.group}
                      </span>
                    </div>
                    <p className="mt-1 max-w-xl text-[13px] text-ink-soft">{agent.promise}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-right">
                      <span className="readout block text-[1.2rem] leading-none text-ink">
                        {agent.metric.value}
                      </span>
                      <span className="block max-w-[160px] text-[10px] leading-snug text-ink-mute">
                        {agent.metric.label}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-paper py-section-sm">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Next</p>
              <h2 className="mt-2 text-display-m text-ink">Coming soon</h2>
              <p className="mt-2 max-w-lg text-[14px] text-ink-soft">
                On the roadmap, not in the demo. Each one follows the same rules: no clinical
                decisions, human approval, full audit.
              </p>
            </div>
            <Button href="/platform/book-demo" variant="secondary" size="sm">
              Book a demo
            </Button>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {comingAgents.map((agent) => (
              <li key={agent.name} className="border border-dashed border-ink/25 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-medium text-ink">{agent.name}</p>
                  <Badge tone="neutral">Coming soon</Badge>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-mute">{agent.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
