import type { Metadata } from "next";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { InsuranceDirectory } from "@/components/sections/InsuranceDirectory";
import { InsuranceCheckForm } from "@/components/forms/InsuranceCheckForm";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { billingFaqs, selfPayPrices } from "@/lib/data/insurance";
import { clinic } from "@/lib/data/clinic";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Insurance & billing",
  description:
    "Insurance plans accepted at Northfield Family Medicine, self-pay prices, billing questions and how to pay a bill. Plans include Aetna, BCBS of Texas, Cigna, UnitedHealthcare, Humana, Medicare, Oscar, Ambetter and Tricare.",
  alternates: { canonical: "/insurance-billing" },
  openGraph: {
    title: "Insurance & billing · Northfield Family Medicine",
    description:
      "40+ plans accepted, published self-pay prices, and a real billing team.",
    url: "/insurance-billing",
  },
};

export default function InsuranceBillingPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Insurance & billing", href: "/insurance-billing" },
        ])}
      />
      <JsonLd
        data={faqJsonLd(
          billingFaqs.map((faq, index) => ({
            id: `billing-${index}`,
            category: "Billing" as const,
            question: faq.question,
            answer: faq.answer,
          })),
        )}
      />

      <PageHeader
        breadcrumbs={[{ name: "Insurance & billing", href: "/insurance-billing" }]}
        eyebrow="Insurance & billing"
        title={
          <>
            Coverage you can check
            <br />
            before you book.
          </>
        }
        description={
          <p>
            Forty-plus plans in network, published self-pay prices, and a billing team
            that answers the phone. If a claim goes sideways, we fix it with you rather
            than sending you a statement and hoping.
          </p>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button href={clinic.billPayUrl} external size="md">
            Pay a bill
          </Button>
          <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Billing portal (placeholder)
          </span>
        </div>
      </PageHeader>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="check-heading"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              Check a plan
            </p>
            <h2 id="check-heading" className="text-display-m font-semibold text-ink">
              Is my plan
              <br />
              in network?
            </h2>
            <p className="mt-4 max-w-sm text-body text-ink-soft">
              This checks our current list — it is not a guarantee of benefits. We
              re-verify eligibility the day before your visit.
            </p>
            <div className="mt-6 flex items-start gap-2.5 border-t border-ink/10 pt-5 text-[12px] leading-relaxed text-ink-mute">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-open"
                aria-hidden="true"
              />
              <p>
                Member IDs are used for this check only and are never stored in your
                browser.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <InsuranceCheckForm />
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="plans-heading"
      >
        <div className="shell">
          <Reveal>
            <h2 id="plans-heading" className="text-heading font-semibold text-ink">
              Plans we work with.
            </h2>
            <p className="mt-2 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
              Commercial, Medicare Advantage, marketplace and Medicaid plans. This list is
              illustrative demo content and must be confirmed with the billing team.
            </p>
          </Reveal>
          <Reveal className="mt-7">
            <InsuranceDirectory />
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-bone py-12 md:py-16"
        aria-labelledby="selfpay-heading"
      >
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <h2 id="selfpay-heading" className="text-heading font-semibold text-ink">
              Self-pay prices.
            </h2>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-soft">
              No insurance, no surprise. These are the cash prices for common visits,
              published in full. Labs and imaging are billed at cost with a written
              estimate before anything is ordered.
            </p>
            <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
              Prices reviewed annually · self-pay, no insurance billed
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Self-pay price list</caption>
              <thead>
                <tr className="border-b border-ink/20">
                  <th
                    scope="col"
                    className="py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute"
                  >
                    Visit
                  </th>
                  <th
                    scope="col"
                    className="py-3 text-right font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute"
                  >
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {selfPayPrices.map((row) => (
                  <tr key={row.service} className="border-b border-ink/10 align-top">
                    <th scope="row" className="py-3.5 pr-4 font-normal">
                      <span className="block text-[13.5px] text-ink">{row.service}</span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-mute">
                        {row.note}
                      </span>
                    </th>
                    <td className="readout whitespace-nowrap py-3.5 text-right text-[14px] text-ink">
                      {formatMoney(row.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <MagneticButton href="/book" size="sm">
                Book as self-pay
              </MagneticButton>
              <p className="text-[11.5px] text-ink-mute">
                Financial assistance available — ask the front desk.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="border-b border-ink/10 bg-paper py-12 md:py-16"
        aria-labelledby="billing-faq"
      >
        <div className="shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <Reveal>
            <h2 id="billing-faq" className="text-heading font-semibold text-ink">
              Billing questions.
            </h2>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-soft">
              Call the billing team at {clinic.phone}, option 2. Most questions take one
              call.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <Accordion
              items={billingFaqs.map((faq, index) => ({
                id: `billing-${index}`,
                question: faq.question,
                answer: faq.answer,
              }))}
            />
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
