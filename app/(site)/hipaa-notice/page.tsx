import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/sections/LegalPageView";
import { getLegalPage } from "@/lib/data/legal";

const page = getLegalPage("hipaa-notice");

export const metadata: Metadata = {
  title: "Notice of Privacy Practices",
  description:
    "How Northfield Family Medicine may use and disclose protected health information, and how patients can access that information.",
  alternates: { canonical: "/hipaa-notice" },
};

export default function HipaaNoticePage() {
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
