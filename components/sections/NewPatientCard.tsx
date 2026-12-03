import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { clinic } from "@/lib/data/clinic";
import { formatMoney } from "@/lib/utils";

const included = [
  "A full medication and history review",
  "Labs drawn on site, results in ~48 hours",
  "A written plan and a recall date",
  "Direct portal access to your care team",
];

export function NewPatientCard() {
  return (
    <section className="relative overflow-hidden border-b border-ink/10 bg-bone py-section">
      <div className="shell grid items-center gap-14 lg:grid-cols-[1fr_0.85fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
            New patients
          </p>
          <h2 className="max-w-[16ch] text-display-l font-semibold text-ink">
            Your first visit is forty minutes. On purpose.
          </h2>
          <div className="prose-editorial mt-6">
            <p>
              Most clinics book fifteen. We book forty because the first conversation is
              where most of the useful work happens — the part of your history that is not
              in any record, the medication you stopped taking, the thing you almost did
              not mention.
            </p>
          </div>
          <Link
            href="/new-patients"
            className="link-draw mt-6 inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-ink"
          >
            What to expect as a new patient
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <dl className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-ink/10 pt-6">
            <div>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                First visit
              </dt>
              <dd className="readout mt-1 text-lg text-ink">
                {clinic.newPatientVisitMinutes} minutes
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                Self-pay
              </dt>
              <dd className="readout mt-1 text-lg text-ink">{formatMoney(185)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                Follow-ups
              </dt>
              <dd className="readout mt-1 text-lg text-ink">
                {clinic.establishedVisitMinutes} minutes
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-mute">
                Languages
              </dt>
              <dd className="mt-1 text-lg text-ink">EN · ES · हिन्दी</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.08}>
          <TiltCard>
            <div className="relative border border-ink/15 bg-paper p-7 shadow-soft md:p-9">
              <div className="flex items-start justify-between border-b border-ink/10 pb-5">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">
                    First appointment
                  </p>
                  <p className="mt-1 font-display text-lg font-medium text-ink">
                    New patient exam
                  </p>
                </div>
                <span className="rounded-full border border-accent/40 bg-accent/[0.07] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-accent-text">
                  No referral
                </span>
              </div>

              <div className="flex items-end gap-3 py-7">
                <span className="font-display text-[6.5rem] font-semibold leading-[0.78] tracking-[-0.06em] text-ink">
                  40
                </span>
                <span className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
                  minutes
                  <span className="mt-1 block text-ink-soft">with one clinician</span>
                </span>
              </div>

              <ul className="space-y-3 border-t border-ink/10 pt-5">
                {included.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13.5px] text-ink-soft"
                  >
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-open/30 bg-open/[0.08]">
                      <Check className="h-2.5 w-2.5 text-open" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <MagneticButton href="/book" fullWidth size="md">
                  Book your first visit
                </MagneticButton>
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                  Most plans cover it · Self-pay {formatMoney(185)}
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </div>
    </section>
  );
}
