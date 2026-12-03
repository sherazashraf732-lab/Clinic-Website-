import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { getDb } from "@/lib/db/mock-store";
import { profile } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { createRuleAction, toggleRuleAction } from "../../actions";

export const metadata = { title: "Routing rules" };

export default function RulesPage({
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
        eyebrow="Clinician-created routing"
        title="Routing rules"
        description="Results are routed by these rules, written by a clinician. The system reads the lab's own flag field — never the result text, which it does not store."
      />

      {searchParams.denied ? (
        <p role="alert" className="mb-3 border border-[#972c18]/30 bg-[#fdf5f3] px-3 py-2 text-[12px] text-[#972c18]">
          Only owners and clinicians can change routing rules.
        </p>
      ) : null}
      {searchParams.invalid ? (
        <p role="alert" className="mb-3 border border-accent/40 bg-accent/[0.06] px-3 py-2 text-[12px] text-accent-text">
          Give the rule a name.
        </p>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title={`${db.routing_rules.length} rules`}>
          {db.routing_rules.length === 0 ? (
            <Empty>No rules yet. Results default to warn and go to the ordering clinician.</Empty>
          ) : (
            <ul className="divide-y divide-ink/10">
              {db.routing_rules.map((rule) => (
                <li key={rule.id} className="flex flex-wrap items-start gap-2 py-2.5 first:pt-0 last:pb-0">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] text-ink">{rule.name}</span>
                    <span className="readout mt-0.5 block text-[10px] text-ink-mute">
                      when lab_flag = {rule.condition.lab_flag} → {rule.action.route_to} ·{" "}
                      {rule.action.priority} · by {profile(rule.created_by)?.full_name ?? "clinician"}
                    </span>
                  </span>
                  <span
                    className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                      rule.active
                        ? "border-open/30 bg-open/[0.07] text-open"
                        : "border-ink/20 text-ink-mute"
                    }`}
                  >
                    {rule.active ? "active" : "paused"}
                  </span>
                  {canManage ? (
                    <form action={toggleRuleAction}>
                      <input type="hidden" name="id" value={rule.id} />
                      <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                        {rule.active ? "Pause" : "Activate"}
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="New rule">
          {canManage ? (
            <form action={createRuleAction} className="space-y-2.5">
              <div>
                <label htmlFor="name" className="dash-label block">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  placeholder="Critical potassium → clinician urgent"
                  className="field-input mt-1 text-[13px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="lab_flag" className="dash-label block">
                    Lab flag
                  </label>
                  <select id="lab_flag" name="lab_flag" className="field-input mt-1 text-[13px]">
                    <option value="abnormal">Abnormal</option>
                    <option value="critical">Critical</option>
                    <option value="normal">Normal</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="priority" className="dash-label block">
                    Priority
                  </label>
                  <select id="priority" name="priority" className="field-input mt-1 text-[13px]">
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                    <option value="warn">Warn</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="route_to" className="dash-label block">
                  Route to
                </label>
                <select id="route_to" name="route_to" className="field-input mt-1 text-[13px]">
                  <option value="ordering_clinician">Ordering clinician</option>
                  <option value="front_desk">Front desk</option>
                </select>
              </div>
              <button className="min-h-[40px] w-full bg-pine px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-bone hover:bg-pine-deep">
                Create rule
              </button>
              <p className="text-[10.5px] leading-relaxed text-ink-mute">
                A rule only changes severity and who gets the task. It never interprets a value and
                never writes a message.
              </p>
            </form>
          ) : (
            <Empty>Read-only. Clinicians own routing rules.</Empty>
          )}
        </Panel>
      </div>
    </div>
  );
}
