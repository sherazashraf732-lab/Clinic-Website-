import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { TrustBar } from "@/components/sections/TrustBar";
import { VisitTimeline } from "@/components/sections/VisitTimeline";
import { ServicesRail } from "@/components/sections/ServicesRail";
import { NewPatientCard } from "@/components/sections/NewPatientCard";
import { DoctorList } from "@/components/sections/DoctorList";
import { Stats } from "@/components/sections/Stats";
import { InsuranceMarquee } from "@/components/sections/InsuranceMarquee";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQSection } from "@/components/sections/FAQ";
import { LocationBlock } from "@/components/sections/LocationBlock";
import { BookingWidget } from "@/components/sections/BookingWidget";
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
    title: "Northfield Family Medicine — Medicine that keeps pace with you.",
    description:
      "Primary care for the whole household in North Austin. Same-day slots, on-site labs, and clinicians who remember the details.",
    url: "/",
  },
};

export default function HomePage() {
  const homeFaqs = homeFaqIds
    .map((id) => faqs.find((faq) => faq.id === id))
    .filter((faq): faq is NonNullable<typeof faq> => Boolean(faq));

  return (
    <>
      <JsonLd data={faqJsonLd(homeFaqs)} />
      <Hero />
      <TrustBar />
      <VisitTimeline />
      <ServicesRail />
      <NewPatientCard />
      <DoctorList />
      <Stats />
      <InsuranceMarquee />
      <Testimonials />
      <FAQSection />
      <LocationBlock />
      <BookingWidget />
      <CTA />
    </>
  );
}
