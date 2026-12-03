import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPageView } from "@/components/sections/LegalPageView";
import { getLegalPage } from "@/lib/data/legal";

const page = getLegalPage("accessibility");

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description:
    "Northfield Family Medicine's accessibility commitment for this website and our clinic, including interpreter services and how to report a barrier.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
