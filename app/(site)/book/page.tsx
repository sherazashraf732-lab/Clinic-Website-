import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { BookingFlow } from "@/components/forms/BookingFlow";
import { clinic } from "@/lib/data/clinic";
import { telHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Book a visit",
  description:
    "Book a primary care visit at Northfield Family Medicine in North Austin. Choose a reason, a clinician and a live time slot, then confirm. No payment online.",
  alternates: { canonical: "/book" },
  openGraph: {
    title: "Book a visit · Northfield Family Medicine",
    description: "Five short steps, live openings, no payment online.",
    url: "/book",
  },
};

export default function BookPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ name: "Book a visit", href: "/book" }]}
        eyebrow="Scheduling"
        title={
          <>
            Book a visit.
            <br />
            Hold the time in about a minute.
          </>
        }
        description={
          <p className="max-w-prose">
            Real openings, held while you enter your details. New patients are welcome
            without calling first. If you would rather talk to someone, the front desk
            answers at{" "}
            <a
              href={telHref(clinic.phone)}
              className="text-mint underline underline-offset-4"
            >
              {clinic.phone}
            </a>
            .
          </p>
        }
      />
      <BookingFlow />
    </>
  );
}
