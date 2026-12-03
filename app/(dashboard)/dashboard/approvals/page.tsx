import Link from "next/link";
import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { ApprovalsInbox, type ApprovalItem } from "@/components/dashboard/ApprovalsInbox";
import { getDb } from "@/lib/db/mock-store";
import { patientName, profile } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { relative } from "@/lib/dashboard/format";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Approvals" };

const AGENT_NAMES: Record<string, string> = {
  scheduler: "Smart Scheduler",
  journey: "Patient Journey Detective",
  noshow: "No-Show Recovery",
  revenue: "Revenue Leak Detective",
  summary: "Owner Daily Summary",
};

export default function ApprovalsPage() {
  const session = requireSession();
  const db = getDb();
  const pending = db.approvals
    .filter((approval) => approval.status === "pending")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const decided = db.approvals
    .filter((approval) => approval.status !== "pending")
    .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""))
    .slice(0, 8);

  const items: ApprovalItem[] = pending.map((approval) => {
    const finding = db.agent_findings.find((f) => f.id === approval.finding_id);
    return {
      id: approval.id,
      agentKey: AGENT_NAMES[approval.agent_key] ?? approval.agent_key,
      actionType: approval.action_type,
      summary: finding?.summary ?? approval.preview,
      preview: approval.preview,
      draft: String(
        (approval.payload as { body?: string }).body ??
          (approval.payload as { narrative?: string }).narrative ??
          approval.preview,
      ),
      severity: (finding?.severity ?? "info") as Severity,
      patientName: patientName(finding?.patient_id ?? null),
      kind: finding?.kind ?? approval.action_type,
    };
  });

  const grouped = new Map<string, ApprovalItem[]>();
  for (const item of items) {
    const list = grouped.get(item.agentKey) ?? [];
    list.push(item);
    grouped.set(item.agentKey, list);
  }

  return (
    <div>
      <DashHeader
        eyebrow={`Signed in as ${session.name}`}
        title="Approvals inbox"
        description="Every outbound message and record change waits here. The finding explains why; the preview shows exactly what will happen."
      />

      {items.length === 0 ? (
        <Panel>
          <Empty>
            Nothing waiting. The agents only create an approval when a human decision is required.
          </Empty>
        </Panel>
      ) : (
        <div className="space-y-6">
          {Array.from(grouped.entries()).map(([agent, group]) => (
            <section key={agent}>
              <div className="mb-2 flex items-center justify-between border-b border-ink/10 pb-1.5">
                <h2 className="dash-label text-ink-soft">{agent}</h2>
                <span className="readout text-[10px] text-ink-mute">{group.length}</span>
              </div>
              <ApprovalsInbox items={group} />
            </section>
          ))}
        </div>
      )}

      <div className="mt-8">
        <h2 className="dash-label mb-2 border-b border-ink/10 pb-1.5">Recently decided</h2>
        {decided.length === 0 ? (
          <Empty>No decisions yet. Approve one above and it appears here and in the audit log.</Empty>
        ) : (
          <ul className="dash-panel divide-y divide-ink/10">
            {decided.map((approval) => (
              <li key={approval.id} className="flex flex-wrap items-center gap-2 px-3.5 py-2.5">
                <span
                  className={`font-mono text-[9.5px] uppercase tracking-[0.1em] ${
                    approval.status === "rejected" ? "text-[#972c18]" : "text-open"
                  }`}
                >
                  {approval.status}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-soft">
                  {approval.preview.split("\n")[0]}
                </span>
                <span className="text-[11px] text-ink-mute">
                  {profile(approval.decided_by)?.full_name ?? "system"} ·{" "}
                  {approval.decided_at ? relative(approval.decided_at, new Date()) : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[11px] text-ink-mute">
          Bulk approve is limited to template reminders. Record changes and facility messages are
          one at a time.{" "}
          <Link href="/dashboard/audit" className="underline decoration-ink/30 underline-offset-2">
            See the audit log
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
