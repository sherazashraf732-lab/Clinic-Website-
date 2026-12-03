import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DashHeader, Empty, KindBadge, Panel, SeverityBadge, Stat } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { requireSession } from "@/lib/auth/server";
import { clinicianName } from "@/lib/db/repo";
import { buildJourneyBeats } from "@/lib/agents/journey/rules";
import { dateTimeLabel, money, relative, timeLabel } from "@/lib/dashboard/format";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Patient" };

const STATE_STYLES = {
  done: "bg-pine text-bone",
  waiting: "bg-paper text-ink border border-ink/30",
  overdue: "bg-accent text-bone",
  cancelled: "bg-panel text-ink-mute",
} as const;

export default function PatientPage({ params }: { params: { id: string } }) {
  const session = requireSession();
  const db = getDb();
  const patient = db.patients.find((p) => p.id === params.id);
  if (!patient) notFound();

  const now = clinicNow();
  const appointments = db.appointments
    .filter((a) => a.patient_id === patient.id)
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const visits = db.visits.filter((v) =>
    appointments.some((a) => a.id === v.appointment_id),
  );
  const orders = db.orders.filter((o) => o.patient_id === patient.id);
  const followUps = db.follow_ups.filter((f) => f.patient_id === patient.id);
  const invoices = db.invoices.filter((i) => i.patient_id === patient.id);
  const findings = db.agent_findings.filter((f) => f.patient_id === patient.id && f.status === "open");
  const messages = db.messages
    .filter((m) => m.patient_id === patient.id)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const consents = db.consents.filter((c) => c.patient_id === patient.id);
  const balance = invoices
    .filter((i) => i.status === "open")
    .reduce((sum, invoice) => sum + invoice.balance_cents, 0);

  const billingOnly = session.role === "billing";
  const beats = buildJourneyBeats({ appointments, visits, orders, followUps, invoices, now });
  const smsConsent = consents.find((c) => c.type === "sms" && !c.revoked_at);

  return (
    <div>
      <Link
        href="/dashboard/patients"
        className="mb-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute hover:text-ink"
      >
        <ArrowLeft className="h-3 w-3" aria-hidden="true" /> All patients
      </Link>

      <DashHeader
        eyebrow={`Demo patient · ${patient.preferred_language === "es" ? "Spanish preferred" : "English preferred"}`}
        title={`${patient.first_name} ${patient.last_name}`}
        description={`DOB ${patient.dob} · ${patient.phone} · ${patient.insurance_carrier || "no carrier on file"}`}
        actions={
          <span
            className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
              smsConsent
                ? "border-open/30 bg-open/[0.07] text-open"
                : "border-ink/20 text-ink-mute"
            }`}
          >
            {smsConsent ? "SMS consent on file" : "No SMS consent"}
          </span>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat label="Visits" value={visits.length} sub="completed" />
        <Stat label="Open loops" value={findings.length} tone={findings.length ? "accent" : "default"} sub="agent findings" />
        {billingOnly ? (
          <Stat label="Balance" value={money(balance)} tone={balance ? "urgent" : "default"} sub="patient responsibility" />
        ) : (
          <Stat label="Orders" value={orders.length} sub="lab, imaging, referral" />
        )}
        <Stat label="Messages" value={messages.length} sub="outbox + inbound" />
      </div>

      {!billingOnly ? (
        <Panel
          title="Journey trace"
          className="mb-4"
          action={<span className="dash-label">Amber = overdue · flat line = gap</span>}
        >
          {beats.length === 0 ? (
            <Empty>No journey beats yet. The trace draws itself as visits, orders and follow-ups appear.</Empty>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="flex min-w-[620px] items-start gap-0">
                <svg width="60" height="46" viewBox="0 0 60 46" aria-hidden="true" className="shrink-0 text-sage">
                  <path d="M0 23h16l4-9 5 18 4-9h15l3-5 3 10h10" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
                <ol className="flex flex-1 items-start">
                  {beats.map((beat, index) => (
                    <li key={beat.id} className="relative flex min-w-[120px] flex-1 flex-col items-center px-1 text-center">
                      {index > 0 ? (
                        <span
                          className={`absolute left-0 right-1/2 top-[7px] h-px ${
                            beat.state === "overdue" ? "bg-accent" : "bg-ink/20"
                          }`}
                          aria-hidden="true"
                        />
                      ) : null}
                      {index < beats.length - 1 ? (
                        <span
                          className={`absolute left-1/2 right-0 top-[7px] h-px ${
                            beats[index + 1]?.state === "overdue" ? "bg-accent" : "bg-ink/20"
                          }`}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={`relative z-10 mt-1 inline-flex h-3 w-3 rounded-full ${STATE_STYLES[beat.state]}`}
                        aria-hidden="true"
                      />
                      <span className="mt-2 block text-[11.5px] font-medium leading-tight text-ink">
                        {beat.label}
                      </span>
                      <span className="readout mt-0.5 block text-[9.5px] text-ink-mute">
                        {beat.at.slice(0, 10)}
                      </span>
                      <span className="mt-1 block text-[10px] leading-snug text-ink-mute">{beat.detail}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </Panel>
      ) : null}

      {findings.length > 0 && !billingOnly ? (
        <Panel title="Open findings" className="mb-4">
          <ul className="divide-y divide-ink/10">
            {findings.map((finding) => (
              <li key={finding.id} className="flex flex-wrap items-start gap-2 py-2.5 first:pt-0 last:pb-0">
                <SeverityBadge severity={finding.severity as Severity} />
                <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-ink-soft">
                  {finding.summary}
                </span>
                <KindBadge kind={finding.kind} />
                <span className="text-[11px] text-ink-mute">{relative(finding.created_at, now)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Appointments">
          {appointments.length === 0 ? (
            <Empty>No appointments on file.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Clinician</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 8).map((appointment) => (
                    <tr key={appointment.id}>
                      <td className="whitespace-nowrap text-[12px]">
                        {dateTimeLabel(appointment.starts_at)}
                      </td>
                      <td className="text-[12px] text-ink-mute">
                        {clinicianName(appointment.clinician_id)}
                      </td>
                      <td className="text-[12px] text-ink-mute">{appointment.type}</td>
                      <td className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                        {appointment.status.replace("_", " ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {!billingOnly ? (
          <Panel title="Orders">
            {orders.length === 0 ? (
              <Empty>No orders on file.</Empty>
            ) : (
              <ul className="divide-y divide-ink/10">
                {orders.slice(0, 7).map((order) => (
                  <li key={order.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
                        {order.kind}
                      </span>
                      <span className="min-w-0 flex-1 text-[12.5px] text-ink">{order.description}</span>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                        {order.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-mute">
                      {order.receiving_facility} · expected{" "}
                      {new Date(order.expected_by).toLocaleDateString("en-US")}
                      {order.lab_flag ? ` · lab flag ${order.lab_flag}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 border-t border-ink/10 pt-2 text-[10.5px] text-ink-mute">
              Result text is never stored or displayed here.
            </p>
          </Panel>
        ) : (
          <Panel title="Invoices">
            {invoices.length === 0 ? (
              <Empty>No invoices on file.</Empty>
            ) : (
              <div className="overflow-x-auto">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Issued</th>
                      <th>Total</th>
                      <th>Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.slice(0, 8).map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="readout text-[11px]">{invoice.issued_at.slice(0, 10)}</td>
                        <td className="readout text-[11px]">{money(invoice.total_cents)}</td>
                        <td className="readout text-[11px]">{money(invoice.balance_cents)}</td>
                        <td className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                          {invoice.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        )}

        {!billingOnly ? (
          <Panel title="Follow-ups">
            {followUps.length === 0 ? (
              <Empty>No follow-ups on file.</Empty>
            ) : (
              <ul className="divide-y divide-ink/10">
                {followUps.slice(0, 6).map((followUp) => (
                  <li key={followUp.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                    <span className="text-[12.5px] text-ink">{followUp.reason}</span>
                    <span className="readout text-[10.5px] text-ink-mute">
                      due {followUp.due_on.slice(0, 10)} · {followUp.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        ) : null}

        <Panel title="Outbox thread" action={<Link href="/dashboard/outbox" className="dash-label hover:text-ink">Open outbox →</Link>}>
          {messages.length === 0 ? (
            <Empty>No messages yet. Approved reminders appear here.</Empty>
          ) : (
            <ul className="space-y-2">
              {messages.slice(-6).map((message) => (
                <li
                  key={message.id}
                  className={`max-w-[95%] px-2.5 py-1.5 text-[12px] leading-relaxed ${
                    message.direction === "out" ? "phone-bubble-out ml-auto" : "phone-bubble-in"
                  }`}
                >
                  <span className="block">{message.body}</span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] opacity-60">
                    {message.direction} · {message.status} · {timeLabel(message.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
