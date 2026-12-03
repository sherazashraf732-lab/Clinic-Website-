import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/sections/LegalPageView";
import { getLegalPage } from "@/lib/data/legal";

const page = getLegalPage("terms");

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing use of the Northfield Family Medicine website, including appointment requests, acceptable use and limitations.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
