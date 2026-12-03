import Link from "next/link";
import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { patient, patientName } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { dateTimeLabel, timeLabel } from "@/lib/dashboard/format";
import { simulateReplyAction } from "../../actions";
import type { Message } from "@/lib/db/types";

export const metadata = { title: "Outbox" };

function Thread({
  messages,
  timezone,
}: {
  messages: Message[];
  timezone: string;
}) {
  return (
    <ul className="space-y-2">
      {messages.map((message) => (
        <li
          key={message.id}
          className={`max-w-[92%] px-3 py-2 text-[12.5px] leading-relaxed ${
            message.direction === "out" ? "phone-bubble-out ml-auto" : "phone-bubble-in"
          }`}
        >
          <span className="whitespace-pre-wrap">{message.body}</span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.06em] opacity-65">
            {message.direction === "out" ? "to" : "from"} {message.to} · {message.status} ·{" "}
            {timeLabel(message.created_at, timezone)}
            {message.block_reason ? ` · blocked: ${message.block_reason}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function OutboxPage({
  searchParams,
}: {
  searchParams: { tab?: string; patient?: string };
}) {
  requireSession();
  const db = getDb();
  const clinic = db.clinics[0];
  const now = clinicNow();
  const tab = searchParams.tab === "email" ? "email" : "sms";

  const sms = db.messages.filter((message) => message.channel === "sms");
  const emails = db.messages.filter((message) => message.channel !== "sms");
  const patientIds = Array.from(
    new Set(sms.map((message) => message.patient_id).filter((id): id is string => Boolean(id))),
  );

  const selectedId = searchParams.patient ?? patientIds[0];
  const selected = patient(selectedId);
  const thread = sms
    .filter((message) => message.patient_id === selectedId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return (
    <div>
      <DashHeader
        eyebrow="Outbox"
        title="Simulated phone and inbox"
        description="Every SMS and email is stored here instead of being sent. Consent, quiet hours and the STOP footer are enforced before a message is queued."
        actions={
          <div className="flex">
            <Link
              href="/dashboard/outbox?tab=sms"
              className={`border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                tab === "sms" ? "border-ink bg-ink text-bone" : "border-ink/20 text-ink-soft"
              }`}
            >
              Phone
            </Link>
            <Link
              href="/dashboard/outbox?tab=email"
              className={`border border-l-0 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                tab === "email" ? "border-ink bg-ink text-bone" : "border-ink/20 text-ink-soft"
              }`}
            >
              Email
            </Link>
          </div>
        }
      />

      {tab === "sms" ? (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Panel title={`Threads · ${patientIds.length}`}>
            {patientIds.length === 0 ? (
              <Empty>No messages yet. Approve a reminder or advance the clock.</Empty>
            ) : (
              <ul className="space-y-1">
                {patientIds.map((id) => {
                  const latest = sms
                    .filter((message) => message.patient_id === id)
                    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
                  return (
                    <li key={id}>
                      <Link
                        href={`/dashboard/outbox?tab=sms&patient=${id}`}
                        className={`block border-l-2 px-2 py-1.5 ${
                          selectedId === id
                            ? "border-l-accent bg-accent/[0.06]"
                            : "border-l-transparent hover:bg-ink/[0.03]"
                        }`}
                      >
                        <span className="block truncate text-[12.5px] text-ink">{patientName(id)}</span>
                        <span className="block truncate text-[10.5px] text-ink-mute">
                          {latest.body.slice(0, 46)}…
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <div className="space-y-3">
            <Panel
              title={selected ? `${selected.first_name} ${selected.last_name} · ${selected.phone}` : "Thread"}
              action={
                selected ? (
                  <Link href={`/dashboard/patients/${selected.id}`} className="dash-label hover:text-ink">
                    Patient record →
                  </Link>
                ) : null
              }
            >
              {thread.length === 0 ? (
                <Empty>Select a thread.</Empty>
              ) : (
                <div className="mx-auto max-w-lg border border-ink/15 bg-bone/50 p-3">
                  <p className="dash-label mb-2 text-center">Northfield · simulated SMS</p>
                  <Thread messages={thread} timezone={clinic.timezone} />
                </div>
              )}
            </Panel>

            {selected ? (
              <Panel title="Simulate a reply">
                <form action={simulateReplyAction} className="space-y-2">
                  <input type="hidden" name="patientId" value={selected.id} />
                  <label htmlFor="reply" className="dash-label block">
                    Inbound message
                  </label>
                  <textarea
                    id="reply"
                    name="body"
                    rows={2}
                    required
                    defaultValue=""
                    placeholder="Type what the patient texts back…"
                    className="field-input text-[13px]"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["YES", "STOP", "Can I come in earlier?", "I have chest pain"].map((preset) => (
                      <button
                        key={preset}
                        type="submit"
                        name="preset"
                        value={preset}
                        className="border border-ink/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/50 hover:text-ink"
                      >
                        {preset}
                      </button>
                    ))}
                    <button
                      type="submit"
                      className="ml-auto bg-pine px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-bone hover:bg-pine-deep"
                    >
                      Send reply
                    </button>
                  </div>
                </form>
                <div className="mt-3 grid gap-1.5 border-t border-ink/10 pt-2 text-[10.5px] leading-relaxed text-ink-mute">
                  <p>
                    <strong className="text-ink-soft">YES</strong> books a held waitlist slot if one
                    is waiting.
                  </p>
                  <p>
                    <strong className="text-ink-soft">STOP</strong> revokes SMS consent immediately
                    and is audited.
                  </p>
                  <p>
                    <strong className="text-ink-soft">Emergency phrases</strong> get the fixed 911
                    reply and an Urgent front-desk task. No AI reply is ever generated.
                  </p>
                </div>
              </Panel>
            ) : null}
          </div>
        </div>
      ) : (
        <Panel title={`Email inbox · ${emails.length}`}>
          {emails.length === 0 ? (
            <Empty>
              No emails yet. The owner summary and facility status requests land here once approved.
            </Empty>
          ) : (
            <ul className="divide-y divide-ink/10">
              {emails
                .slice()
                .sort((a, b) => b.created_at.localeCompare(a.created_at))
                .map((message) => (
                  <li key={message.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-accent-text">
                        {message.template_key ?? "email"}
                      </span>
                      <span className="text-[12px] text-ink">to {message.to}</span>
                      <span className="ml-auto text-[11px] text-ink-mute">
                        {dateTimeLabel(message.created_at, clinic.timezone)}
                      </span>
                    </div>
                    <pre className="mt-1.5 whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-ink-soft">
                      {message.body}
                    </pre>
                  </li>
                ))}
            </ul>
          )}
        </Panel>
      )}

      <p className="mt-3 text-[11px] text-ink-mute">
        Provider: <code className="readout">{process.env.MESSAGING_PROVIDER ?? "outbox"}</code> · no
        real SMS or email can leave this demo. Quiet hours run 9 PM – 8 AM clinic time; messages
        queued then are scheduled for 8 AM.
      </p>
    </div>
  );
}
