import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Portrait } from "@/components/ui/Portrait";
import { TraceDivider } from "@/components/ui/TraceDivider";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { aboutTimeline, community, teamPhotoNote, values } from "@/lib/data/clinic";
import { clinic } from "@/lib/data/clinic";

export const metadata: Metadata = {
  title: "About the practice",
  description:
    "Northfield Family Medicine has cared for North Austin since 2008. Our story, values, timeline and community involvement — five clinicians, one front desk, one chart.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About · Northfield Family Medicine",
    description: "Eighteen years in North Austin, and the same forty-minute first visit.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "About", href: "/about" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "About", href: "/about" }]}
        eyebrow={`Founded ${clinic.founded} · North Austin`}
        title={
          <>
            A small practice
            <br />
            with a long memory.
          </>
        }
        description={
          <p>
            Northfield opened with two rooms, one exam table and a rule that has not
            changed in eighteen years: the first visit gets forty minutes. Everything else
            — the lab, the nurse line, the portal — was built around that.
          </p>
        }
      />

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="story"
      >
        <div className="shell grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              Our story
            </p>
            <h2 id="story" className="text-display-m font-semibold text-ink">
              We built the clinic we
              <br />
              wanted to be patients in.
            </h2>
            <div className="prose-editorial mt-6">
              <p>
                Dr. Anita Rao spent a decade in hospital medicine watching patients arrive
                with problems that a good primary care relationship would have caught
                years earlier. In 2008 she leased two rooms on North Lamar and started
                seeing patients herself, with a shared lab draw station down the hall.
              </p>
              <p>
                The practice grew slowly and deliberately. A second clinician in 2012. An
                on-site lab and X-ray in 2016 so patients stopped making a second trip.
                The 24/7 nurse line, answered by our own nurses, has run since 2016. Video
                visits arrived in 2020 and stayed because patients wanted them.
              </p>
              <p>
                Today five clinicians see more than twelve thousand patients from the same
                suite. The front desk has not moved, the phone is still answered by a
                person, and the first visit is still forty minutes.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <figure>
              <Portrait
                name="Northfield care team"
                initials="NF"
                tint="sage"
                className="aspect-[4/3] w-full border border-ink/12"
                caption="The team · North hallway"
              />
              <figcaption className="mt-3 border-t border-ink/10 pt-3">
                <p className="text-[12.5px] leading-relaxed text-ink-soft">
                  {teamPhotoNote}
                </p>
                <p className="mt-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                  Composite placeholder · team photography to follow
                </p>
              </figcaption>
            </figure>

            <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-ink/10 pt-5">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Patients
                </dt>
                <dd className="readout mt-1 text-xl text-ink">12,400+</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Clinicians
                </dt>
                <dd className="readout mt-1 text-xl text-ink">5</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Languages
                </dt>
                <dd className="mt-1 text-xl text-ink">EN · ES · हिन्दी</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  Years
                </dt>
                <dd className="readout mt-1 text-xl text-ink">
                  {new Date().getFullYear() - clinic.founded}
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="values"
      >
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-3">What we hold to</p>
            <h2 id="values" className="max-w-2xl text-display-m font-semibold text-ink">
              Four principles, and none of them are about volume.
            </h2>
          </Reveal>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {values.map((value, index) => (
              <Reveal key={value.title}>
                <li className="grid gap-3 border-t border-ink/15 pt-5 sm:grid-cols-[48px_1fr]">
                  <span className="readout font-mono text-[10px] tracking-[0.12em] text-accent-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.2rem] font-medium text-ink">
                      {value.title}
                    </h3>
                    <p className="mt-1.5 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                      {value.body}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="timeline"
      >
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-3">Timeline</p>
            <h2 id="timeline" className="text-display-m font-semibold text-ink">
              {clinic.founded} → today.
            </h2>
          </Reveal>

          <ol className="mt-10">
            {aboutTimeline.map((entry) => (
              <li
                key={entry.year}
                className="grid gap-3 border-t border-ink/10 py-6 md:grid-cols-[120px_1fr]"
              >
                <Reveal>
                  <span className="readout font-mono text-[13px] tracking-[0.06em] text-accent-text">
                    {entry.year}
                  </span>
                </Reveal>
                <Reveal delay={0.03}>
                  <h3 className="font-display text-[1.15rem] font-medium text-ink">
                    {entry.title}
                  </h3>
                  <p className="mt-1 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                    {entry.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
          <TraceDivider className="mt-6 opacity-60" />
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="community"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-3">Community</p>
            <h2 id="community" className="text-heading font-semibold text-ink">
              Off the clock, on the block.
            </h2>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-soft">
              A clinic is a neighbor before it is a business. These are the things our
              team does without a billing code attached.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {community.map((item, index) => (
                <li key={item.title} className="grid gap-2 py-5 sm:grid-cols-[40px_1fr]">
                  <span className="readout font-mono text-[9px] tracking-[0.1em] text-accent-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[14px] font-medium text-ink">{item.title}</h3>
                    <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-ink-soft">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
