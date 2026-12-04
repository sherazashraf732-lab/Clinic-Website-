import type { Metadata } from "next";
import { existsSync } from "node:fs";
import path from "node:path";
import { EmeraldHero } from "@/components/home/EmeraldHero";
import { EmeraldServices } from "@/components/home/EmeraldServices";
import { QuoteBand } from "@/components/home/QuoteBand";
import { VisitTimeline } from "@/components/sections/VisitTimeline";
import { NewPatientCard } from "@/components/sections/NewPatientCard";
import { DoctorList } from "@/components/sections/DoctorList";
import { InsuranceMarquee } from "@/components/sections/InsuranceMarquee";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQSection } from "@/components/sections/FAQ";
import { LocationBlock } from "@/components/sections/LocationBlock";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd } from "@/lib/seo";
import { faqs, homeFaqIds } from "@/lib/data/faqs";

export const metadata: Metadata = {
  title: "Family & Internal Medicine in North Austin",
  description:
    "Northfield Family Medicine: primary care in North Austin with same-day visits, forty-minute first appointments, on-site lab and X-ray, and a 24/7 nurse line. Book online.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Northfield Family Medicine — Your health, our priority.",
    description:
      "Primary care for the whole household in North Austin. Same-day slots, on-site labs, and clinicians who remember the details.",
    url: "/",
  },
};

export default function HomePage() {
  const homeFaqs = homeFaqIds
    .map((id) => faqs.find((faq) => faq.id === id))
    .filter((faq): faq is NonNullable<typeof faq> => Boolean(faq));
  const videoAvailable = existsSync(path.join(process.cwd(), "public", "media", "care.mp4"));

  return (
    <>
      <JsonLd data={faqJsonLd(homeFaqs)} />
      <EmeraldHero videoAvailable={videoAvailable} />
      <EmeraldServices />
      <QuoteBand />
      <VisitTimeline />
      <NewPatientCard />
      <DoctorList />
      <InsuranceMarquee />
      <Testimonials />
      <FAQSection />
      <LocationBlock />
      <CTA />
    </>
  );
}
