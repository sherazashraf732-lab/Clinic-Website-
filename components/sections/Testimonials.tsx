import { Star } from "lucide-react";
import { testimonials } from "@/lib/data/testimonials";
import { clinic } from "@/lib/data/clinic";
import { Reveal } from "@/components/motion/Reveal";

function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span
      className={`flex items-center gap-0.5 ${className}`}
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={
            index < rating ? "h-3 w-3 fill-accent text-accent" : "h-3 w-3 text-ink/20"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function Testimonials() {
  const [featured, ...rest] = testimonials;

  return (
    <section
      className="border-b border-ink/10 bg-bone py-section"
      aria-labelledby="testimonials-heading"
    >
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              In their words
            </p>
            <h2
              id="testimonials-heading"
              className="max-w-2xl text-display-m font-semibold text-ink"
            >
              What patients tell us when the door is closed.
            </h2>
          </div>
          <div className="shrink-0 border-l border-ink/15 pl-5">
            <p className="readout text-3xl font-medium text-ink">{clinic.rating.value}</p>
            <Stars rating={5} className="mt-1" />
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute">
              {clinic.rating.count.toLocaleString()} reviews
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <figure className="flex h-full flex-col justify-between border border-ink/10 bg-paper p-8 md:p-10">
              <div>
                <Stars rating={featured.rating} />
                <blockquote className="mt-6 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-medium leading-[1.25] tracking-[-0.02em] text-ink">
                  “{featured.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-8 flex items-end justify-between gap-4 border-t border-ink/10 pt-5">
                <div>
                  <p className="text-[14px] font-medium text-ink">{featured.name}</p>
                  <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
                    {featured.context}
                  </p>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                  {featured.service}
                </span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {rest.slice(0, 2).map((item) => (
              <Reveal key={item.id}>
                <figure className="flex h-full flex-col justify-between border border-ink/10 bg-paper/60 p-6">
                  <div>
                    <Stars rating={item.rating} />
                    <blockquote className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                      “{item.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-[12.5px] font-medium text-ink">{item.name}</p>
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                      {item.service}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {rest.slice(2).map((item) => (
            <Reveal key={item.id}>
              <figure className="h-full border border-ink/10 bg-transparent p-6">
                <Stars rating={item.rating} />
                <blockquote className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-4 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                  {item.name} · {item.context}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
          Demo reviews · first name and last initial · illustrative content only
        </p>
      </div>
    </section>
  );
}
