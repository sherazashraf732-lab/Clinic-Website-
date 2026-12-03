import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServicesExplorer } from "@/components/sections/ServicesExplorer";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { services } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Primary care services at Northfield Family Medicine: annual physicals, chronic disease management, women's health, same-day visits, telehealth, on-site lab and imaging, vaccinations and more.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services · Northfield Family Medicine",
    description: "Twelve primary care services, one chart, in North Austin.",
    url: "/services",
  },
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
        ])}
      />
      <PageHeader
        breadcrumbs={[{ name: "Services", href: "/services" }]}
        eyebrow={`${services.length} services · one corridor`}
        title={
          <>
            Care for the everyday
            <br />
            and the long term.
          </>
        }
        description={
          <p>
            Preventive visits, chronic care, same-day problems and everything that happens
            between. Every service below is delivered by the same five clinicians, in the
            same building, on the same chart.
          </p>
        }
      />
      <ServicesExplorer />
      <CTA />
    </>
  );
}
