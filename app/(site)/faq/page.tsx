import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { FAQExplorer } from "@/components/sections/FAQExplorer";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { faqs } from "@/lib/data/faqs";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Answers about insurance, new patients, cancellations, prescription refills, medical records, the patient portal, telehealth, billing, after-hours care, languages and accessibility.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "FAQ · Northfield Family Medicine",
    description: "Twelve questions patients actually ask on the phone.",
    url: "/faq",
  },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "FAQ", href: "/faq" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "FAQ", href: "/faq" }]}
        eyebrow="Answers"
        title={
          <>
            Asked on the phone,
            <br />
            answered here.
          </>
        }
        description={
          <p>
            Insurance, refills, records, billing, after-hours care and the small logistics
            of being a patient. Search by keyword or filter by category.
          </p>
        }
      />

      <FAQExplorer />
      <CTA />
    </>
  );
}
