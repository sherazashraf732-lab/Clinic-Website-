import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { faqs, homeFaqIds } from "@/lib/data/faqs";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/motion/Reveal";

export function FAQSection() {
  const items = homeFaqIds
    .map((id) => faqs.find((faq) => faq.id === id))
    .filter((faq): faq is NonNullable<typeof faq> => Boolean(faq))
    .map((faq) => ({ id: faq.id, question: faq.question, answer: faq.answer }));

  return (
    <section
      className="border-b border-ink/10 bg-bone py-section"
      aria-labelledby="faq-heading"
    >
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
            Questions
          </p>
          <h2 id="faq-heading" className="text-display-m font-semibold text-ink">
            The things patients
            <br />
            ask on the phone.
          </h2>
          <p className="mt-5 max-w-sm text-body text-ink-soft">
            Answered here so you do not have to hold. If yours is not listed, the front
            desk answers on the second ring.
          </p>
          <Link
            href="/faq"
            className="link-draw mt-6 inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-ink"
          >
            All 12 questions
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <Accordion items={items} defaultOpenId={items[0]?.id} />
        </Reveal>
      </div>
    </section>
  );
}
