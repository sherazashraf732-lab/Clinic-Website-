import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { getDb } from "@/lib/db/mock-store";
import { requireSession } from "@/lib/auth/server";
import { approveTemplateAction, createTemplateAction } from "../../actions";

export const metadata = { title: "Templates" };

export default function TemplatesPage({
  searchParams,
}: {
  searchParams: { denied?: string; invalid?: string };
}) {
  const session = requireSession();
  const db = getDb();
  const canManage = session.role === "owner" || session.role === "clinician";

  return (
    <div>
      <DashHeader
        eyebrow="Message templates"
        title="Pre-approved wording"
        description="Only an approved template for a consented patient may send automatically. Every SMS carries the STOP footer; anything else waits in the inbox."
      />

      {searchParams.denied ? (
        <p role="alert" className="mb-3 border border-[#972c18]/30 bg-[#fdf5f3] px-3 py-2 text-[12px] text-[#972c18]">
          Only owners and clinicians can create or approve templates.
        </p>
      ) : null}
      {searchParams.invalid ? (
        <p role="alert" className="mb-3 border border-accent/40 bg-accent/[0.06] px-3 py-2 text-[12px] text-accent-text">
          {searchParams.invalid === "stop"
            ? "An SMS template must include “Reply STOP to opt out.”"
            : "A key and body are required."}
        </p>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel title={`${db.message_templates.length} templates`}>
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Ch</th>
                  <th>Lang</th>
                  <th>Body</th>
                  <th>Approved</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {db.message_templates.map((template) => (
                  <tr key={template.id}>
                    <td className="readout text-[10.5px] text-ink">{template.key}</td>
                    <td className="font-mono text-[9.5px] uppercase text-ink-mute">{template.channel}</td>
                    <td className="readout text-[10.5px] uppercase text-ink-mute">{template.language}</td>
                    <td className="max-w-[360px] text-[11.5px] leading-snug text-ink-soft">
                      {template.body}
                    </td>
                    <td className="text-[11px]">
                      {template.approved_at ? (
                        <span className="text-open">
                          {template.approved_at.slice(0, 10)}
                        </span>
                      ) : (
                        <span className="text-accent-text">draft</span>
                      )}
                    </td>
                    <td>
                      {!template.approved_at && canManage ? (
                        <form action={approveTemplateAction}>
                          <input type="hidden" name="id" value={template.id} />
                          <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                            Approve
                          </button>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="New template">
          {canManage ? (
            <form action={createTemplateAction} className="space-y-2.5">
              <div>
                <label htmlFor="key" className="dash-label block">
                  Key
                </label>
                <input
                  id="key"
                  name="key"
                  required
                  placeholder="post_visit_checkin"
                  className="field-input mt-1 text-[13px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="channel" className="dash-label block">
                    Channel
                  </label>
                  <select id="channel" name="channel" className="field-input mt-1 text-[13px]">
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="language" className="dash-label block">
                    Language
                  </label>
                  <select id="language" name="language" className="field-input mt-1 text-[13px]">
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="dash-label block">
                  Subject (email only)
                </label>
                <input id="subject" name="subject" className="field-input mt-1 text-[13px]" />
              </div>
              <div>
                <label htmlFor="body" className="dash-label block">
                  Body · {"{{placeholders}}"}
                </label>
                <textarea
                  id="body"
                  name="body"
                  required
                  rows={5}
                  placeholder="Northfield Family Medicine: {{message}}. Reply STOP to opt out."
                  className="field-input mt-1 text-[13px]"
                />
              </div>
              <button className="min-h-[40px] w-full bg-pine px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-bone hover:bg-pine-deep">
                Save as draft
              </button>
              <p className="text-[10.5px] leading-relaxed text-ink-mute">
                New templates start unapproved. A clinician approves them in the table, and only
                then can the auto-send path use them.
              </p>
            </form>
          ) : (
            <Empty>Read-only. Owners and clinicians can edit templates.</Empty>
          )}
        </Panel>
      </div>
    </div>
  );
}
