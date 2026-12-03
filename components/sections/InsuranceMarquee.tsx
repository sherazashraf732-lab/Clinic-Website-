import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { insurancePlans } from "@/lib/data/insurance";
import { Marquee } from "@/components/motion/Marquee";

const featured = insurancePlans.slice(0, 9);

export function InsuranceMarquee() {
  return (
    <section
      className="border-b border-ink/10 bg-panel/60 py-10"
      aria-labelledby="insurance-heading"
    >
      <div className="shell flex flex-col gap-5 pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow mb-2">In network</p>
          <h2 id="insurance-heading" className="text-heading font-semibold text-ink">
            40+ plans accepted, and we verify yours before you arrive.
          </h2>
        </div>
        <Link
          href="/insurance-billing"
          className="link-draw inline-flex shrink-0 items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-ink"
        >
          Check your plan
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="border-y border-ink/10 py-5">
        <Marquee speed={38}>
          {featured.map((plan) => (
            <span key={plan.name} className="flex items-center">
              <span className="whitespace-nowrap px-6 font-display text-[1.6rem] font-medium tracking-[-0.02em] text-ink/75 md:px-9 md:text-[2rem]">
                {plan.name}
              </span>
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70"
                aria-hidden="true"
              />
            </span>
          ))}
        </Marquee>
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-3 pt-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
          Including Medicare, Tricare and marketplace plans · Self-pay available
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
          Participation changes quarterly
        </p>
      </div>
    </section>
  );
}
