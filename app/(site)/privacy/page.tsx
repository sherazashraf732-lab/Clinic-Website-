import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/sections/LegalPageView";
import { getLegalPage } from "@/lib/data/legal";

const page = getLegalPage("privacy");

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Northfield Family Medicine handles information collected through this website, and how that differs from protected health information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
