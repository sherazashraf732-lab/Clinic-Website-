import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { DoctorDirectory } from "@/components/sections/DoctorDirectory";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { doctors } from "@/lib/data/doctors";

export const metadata: Metadata = {
  title: "Our doctors",
  description:
    "Meet the five clinicians at Northfield Family Medicine in North Austin: internal medicine, family medicine, women's health, cardiometabolic care and same-day visits.",
  alternates: { canonical: "/doctors" },
  openGraph: {
    title: "Our doctors · Northfield Family Medicine",
    description: "Five clinicians, one front desk, in North Austin.",
    url: "/doctors",
  },
};

export default function DoctorsPage() {
  const accepting = doctors.filter((doctor) => doctor.acceptingNewPatients).length;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Our doctors", href: "/doctors" },
        ])}
      />
      <PageHeader
        breadcrumbs={[{ name: "Our doctors", href: "/doctors" }]}
        eyebrow={`${doctors.length} clinicians · ${accepting} accepting new patients`}
        title={
          <>
            The people who
            <br />
            answer the phone.
          </>
        }
        description={
          <p>
            Five clinicians with different specialties and the same schedule philosophy:
            enough time to ask the second question. Filter by specialty, language or
            availability.
          </p>
        }
      />
      <DoctorDirectory />
      <CTA />
    </>
  );
}
