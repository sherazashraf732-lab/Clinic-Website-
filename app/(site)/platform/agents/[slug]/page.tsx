import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AgentDemo } from "@/components/platform/AgentDemo";
import { platformAgents } from "@/lib/data/platform";
import { TraceDivider } from "@/components/ui/TraceDivider";

interface Props {
  params: { slug: string };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return platformAgents.map((agent) => ({ slug: agent.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const agent = platformAgents.find((row) => row.slug === params.slug);
  if (!agent) return { title: "Agent not found" };
  return {
    title: agent.name,
    description: agent.promise,
    alternates: { canonical: `/platform/agents/${agent.slug}` },
  };
}

export default function AgentDetailPage({ params }: Props) {
  const agent = platformAgents.find((row) => row.slug === params.slug);
  if (!agent) notFound();
  const index = platformAgents.findIndex((row) => row.slug === agent.slug);
  const next = platformAgents[(index + 1) % platformAgents.length];

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: "For clinics", href: "/platform" },
          { name: "Agents", href: "/platform/agents" },
          { name: agent.name, href: `/platform/agents/${agent.slug}` },
        ]}
        eyebrow={agent.group}
        title={agent.name}
        description={agent.promise}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="open">
            <span className="h-1 w-1 rounded-full bg-open" /> {agent.status}
          </Badge>
          <Badge>{agent.metric.value} · {agent.metric.label}</Badge>
        </div>
      </PageHeader>

      {/* 1 · Problem */}
      <section className="shell section-sm">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <SectionHeading eyebrow="01 · Problem" title={agent.problem.lead} />
          <div className="space-y-3 text-[15px] leading-relaxed text-ink-soft">
            {agent.problem.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 2 · What it does */}
      <section className="bg-paper py-section-sm">
        <div className="shell grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <SectionHeading eyebrow="02 · What it does" title="The work, in plain terms." />
          <ul className="space-y-3">
            {agent.whatItDoes.map((item) => (
              <li key={item} className="flex items-start gap-2.5 border-b border-ink/10 pb-3 text-[14px] leading-relaxed text-ink-soft last:border-0">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 · How it works */}
      <section className="shell section-sm">
        <SectionHeading
          eyebrow="03 · How it works"
          title="Three steps, no mystery."
          body="Deterministic code does the detection. The model is optional and never decides."
        />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {agent.steps.map((step, stepIndex) => (
            <li key={step.title} className="border border-ink/15 bg-paper p-5">
              <span className="readout text-[11px] text-accent-text">Step {stepIndex + 1}</span>
              <h3 className="mt-2 text-[15px] font-medium text-ink">{step.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-mute">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 4 · Demo */}
      <section className="bg-pine py-section-sm text-bone">
        <div className="shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-bone/55">04 · Demo</p>
            <h2 className="mt-2 text-display-m text-bone">{agent.demo.title}</h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-bone/70">
              {agent.demo.description}
            </p>
            <p className="mt-5 text-[12px] leading-relaxed text-bone/50">
              This browser mock is illustrative sample data. The real demo console runs the seeded
              clinic database end to end.
            </p>
            <div className="mt-5">
              <Button href="/login" variant="light" size="sm">
                Open the real console
              </Button>
            </div>
          </div>
          <div className="text-ink">
            <AgentDemo slug={agent.slug} />
          </div>
        </div>
      </section>

      {/* 5 · Pricing / availability */}
      <section className="shell section-sm">
        <SectionHeading
          eyebrow="05 · Pricing & availability"
          title="What you get, and what it costs."
          body={agent.pricing.note}
        />
        <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1.2fr]">
          <div className="border border-accent/40 bg-accent/[0.04] p-5">
            <span className="dash-label">Availability</span>
            <p className="mt-1 text-[1.35rem] leading-tight text-ink">{agent.pricing.availability}</p>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-mute">
              Live clinics run this against their own database and messaging providers after the
              go-live checklist in the security section.
            </p>
            <div className="mt-4">
              <Button href="/platform/book-demo" size="sm">
                Book a demo
              </Button>
            </div>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {agent.pricing.includes.map((item) => (
              <li key={item} className="flex items-start gap-2 border border-ink/10 p-3 text-[12.5px] leading-snug text-ink-soft">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-open" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <TraceDivider />

      <section className="shell py-8">
        <Link
          href={`/platform/agents/${next.slug}`}
          className="group flex flex-wrap items-center justify-between gap-3"
        >
          <span>
            <span className="dash-label block">Next agent</span>
            <span className="block text-[1.2rem] text-ink group-hover:text-accent-text">{next.name}</span>
          </span>
          <ArrowRight className="h-5 w-5 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
