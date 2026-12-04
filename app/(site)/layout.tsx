import { clinic } from "@/lib/data/clinic";
import { fullAddress } from "@/lib/utils";
import { medicalClinicJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { StickyHeader } from "@/components/motion/StickyHeader";
import { BackToTop } from "@/components/motion/BackToTop";
import { PageCurtain } from "@/components/motion/PageCurtain";
import { MobileBar } from "@/components/layout/MobileBar";
import { Footer } from "@/components/sections/Footer";

/** Marketing chrome. The dashboard deliberately does not mount any of this. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[200] -translate-y-32 rounded-sm bg-pine px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-bone transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <JsonLd data={medicalClinicJsonLd()} />
      <SmoothScroll>
        <StickyHeader />
        <main id="main-content">{children}</main>
        <Footer />
        <PageCurtain />
        <MobileBar />
        <BackToTop />
      </SmoothScroll>
      <p className="sr-only">
        {clinic.name}, {fullAddress()}. Telephone {clinic.phone}. For emergencies call 911.
      </p>
    </>
  );
}
