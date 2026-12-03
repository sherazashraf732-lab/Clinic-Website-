import Link from "next/link";
import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { requireRole } from "@/lib/auth/server";
import { dateTimeLabel, relative } from "@/lib/dashboard/format";

export const metadata = { title: "Audit log" };

export default function AuditPage({
  searchParams,
}: {
  searchParams: { actor?: string; q?: string };
}) {
  requireRole(["owner", "clinician"]);
  const db = getDb();
  const now = clinicNow();
  const actor = searchParams.actor ?? "all";
  const query = (searchParams.q ?? "").toLowerCase();

  const rows = db.audit_log
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at))
    .filter((row) => (actor === "all" ? true : row.actor_type === actor))
    .filter((row) =>
      query
        ? `${row.action} ${row.actor_id} ${row.entity_type}`.toLowerCase().includes(query)
        : true,
    )
    .slice(0, 200);

  return (
    <div>
      <DashHeader
        eyebrow="Append-only"
        title="Audit log"
        description="Every agent run, finding, approval decision, outbound message and staff change is recorded with who, what, when and the before/after state."
      />

      <form action="/dashboard/audit" className="mb-3 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="actor" className="dash-label block">
            Actor
          </label>
          <select
            id="actor"
            name="actor"
            defaultValue={actor}
            className="mt-1 h-9 border border-ink/15 bg-paper px-2 text-[12.5px]"
          >
            <option value="all">Everyone</option>
            <option value="user">Staff</option>
            <option value="agent">Agents</option>
            <option value="system">System</option>
          </select>
        </div>
        <div>
          <label htmlFor="q" className="dash-label block">
            Contains
          </label>
          <input
            id="q"
            name="q"
            defaultValue={searchParams.q ?? ""}
            placeholder="approval, message, consent…"
            className="mt-1 h-9 w-56 border border-ink/15 bg-paper px-2 text-[12.5px]"
          />
        </div>
        <button className="h-9 border border-ink/20 px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/50">
          Filter
        </button>
        <Link href="/dashboard/audit" className="px-2 py-2.5 text-[11px] text-ink-mute hover:text-ink">
          Clear
        </Link>
      </form>

      <Panel title={`${rows.length} entries`}>
        {rows.length === 0 ? (
          <Empty>No audit entries match this filter.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Before → after</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap">
                      <span className="readout block text-[10.5px] text-ink-mute">
                        {relative(row.at, now)}
                      </span>
                      <span className="readout block text-[9px] text-ink/40">
                        {dateTimeLabel(row.at)}
                      </span>
                    </td>
                    <td className="text-[11.5px] text-ink-soft">
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
                        {row.actor_type}
                      </span>
                      <span className="readout block max-w-[130px] truncate text-[9.5px]">
                        {row.actor_id}
                      </span>
                    </td>
                    <td className="text-[11.5px] text-ink">{row.action}</td>
                    <td className="text-[11px] text-ink-mute">
                      {row.entity_type}
                      <span className="readout block max-w-[120px] truncate text-[9.5px] opacity-70">
                        {row.entity_id}
                      </span>
                    </td>
                    <td className="max-w-[360px]">
                      <pre className="whitespace-pre-wrap break-words font-mono text-[9.5px] leading-snug text-ink-mute">
                        {row.before ? `− ${JSON.stringify(row.before)}\n` : ""}
                        {row.after ? `+ ${JSON.stringify(row.after)}` : "—"}
                      </pre>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
