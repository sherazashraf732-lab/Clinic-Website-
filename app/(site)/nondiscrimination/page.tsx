import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/sections/LegalPageView";
import { getLegalPage } from "@/lib/data/legal";

const page = getLegalPage("nondiscrimination");

export const metadata: Metadata = {
  title: "Nondiscrimination Notice",
  description:
    "Northfield Family Medicine complies with applicable Federal civil rights laws, including Section 1557 of the Affordable Care Act.",
  alternates: { canonical: "/nondiscrimination" },
};

export default function NondiscriminationPage() {
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
