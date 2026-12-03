import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { DemoRequestForm } from "@/components/forms/DemoRequestForm";
import { ArrowRight, Clock3, ShieldCheck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Book a demo",
  description:
    "A seven-minute demo of the Northfield clinic agents on fake patient data: an approval, an outbox message, a waitlist YES, a revenue gap and the morning summary.",
  alternates: { canonical: "/platform/book-demo" },
};

export default function BookDemoPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: "For clinics", href: "/platform" },
          { name: "Book a demo", href: "/platform/book-demo" },
        ]}
        eyebrow="Seven minutes"
        title="See a week of clinic work in one sitting."
        description="No slides. A seeded clinic, four logins, a time-travel control and the approvals inbox. We show each agent finding a real administrative gap and a person deciding what happens next."
      />

      <section className="shell section-sm">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="dash-panel p-5 sm:p-7">
            <DemoRequestForm />
          </div>

          <div className="space-y-5">
            <div className="border border-ink/15 bg-paper p-5">
              <p className="dash-label">What the demo shows</p>
              <ol className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-ink-soft">
                {[
                  "The journey detective raises an unreviewed abnormal result — without reading the result.",
                  "A no-show drafts a reschedule; the slot goes to the waitlist; a simulated YES books it.",
                  "The revenue detective totals about $4,800 of planted leakage with a drill-down.",
                  "The owner summary lands in the simulated inbox at 7 AM.",
                  "Every action appears in the audit log with who, what and when.",
                ].map((item, index) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="readout shrink-0 text-[10px] text-accent-text">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: Clock3, title: "7 minutes", body: "Click path, no setup on your side." },
                { icon: ShieldCheck, title: "Fake data", body: "555 numbers, example.com, no PHI." },
                { icon: Users, title: "4 roles", body: "Owner, clinician, front desk, billing." },
              ].map(({ icon: Icon, title, body }) => (
                <div key={title} className="border border-ink/10 p-3">
                  <Icon className="h-4 w-4 text-accent-text" aria-hidden="true" />
                  <p className="mt-2 text-[12px] font-medium text-ink">{title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-ink-mute">{body}</p>
                </div>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-ink-mute">
              This form is a demo request, not a clinical intake. Please do not send patient
              information. For the product story, read{" "}
              <a href="/platform/security" className="underline decoration-ink/30 underline-offset-2">
                the security approach
              </a>{" "}
              <ArrowRight className="inline h-3 w-3" aria-hidden="true" />.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
