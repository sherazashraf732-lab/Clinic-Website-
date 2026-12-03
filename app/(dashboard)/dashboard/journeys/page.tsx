import Link from "next/link";
import { DashHeader, Empty, KindBadge, Panel, SeverityBadge } from "@/components/dashboard/ui";
import { clinicianName, patientName } from "@/lib/db/repo";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { requireSession } from "@/lib/auth/server";
import { relative } from "@/lib/dashboard/format";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Journeys" };

const LOOP_KINDS = [
  { value: "all", label: "All loops" },
  { value: "missing_report", label: "Missing report" },
  { value: "result_unreviewed", label: "Not reviewed" },
  { value: "referral_stuck", label: "Stuck referral" },
  { value: "follow_up_missed", label: "Missed follow-up" },
];

export default function JourneysPage({
  searchParams,
}: {
  searchParams: { kind?: string; clinician?: string; age?: string };
}) {
  requireSession();
  const db = getDb();
  const now = clinicNow();
  const kind = searchParams.kind ?? "all";
  const clinicianFilter = searchParams.clinician ?? "all";
  const minAge = Number(searchParams.age ?? "0");

  const findings = db.agent_findings
    .filter((finding) => finding.status === "open")
    .filter((finding) =>
      ["missing_report", "result_unreviewed", "referral_stuck", "follow_up_missed"].includes(
        finding.kind,
      ),
    )
    .filter((finding) => (kind === "all" ? true : finding.kind === kind))
    .filter((finding) => {
      if (clinicianFilter === "all") return true;
      const order =
        finding.entity_type === "order" ? db.orders.find((o) => o.id === finding.entity_id) : null;
      return order?.ordering_clinician_id === clinicianFilter;
    })
    .filter((finding) => {
      if (!minAge) return true;
      const days = Math.floor((now.getTime() - new Date(finding.created_at).getTime()) / 86_400_000);
      return days >= minAge;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const counts = db.agent_findings
    .filter((f) => f.status === "open")
    .reduce<Record<string, number>>((acc, finding) => {
      acc[finding.kind] = (acc[finding.kind] ?? 0) + 1;
      return acc;
    }, {});

  return (
    <div>
      <DashHeader
        eyebrow="Patient Journey Detective"
        title="Open loops"
        description="Every gap between a visit, an order, a result and the follow-up. No result content is read — only status, dates and the lab's own flag."
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {LOOP_KINDS.slice(1).map((loop) => (
          <Link
            key={loop.value}
            href={`/dashboard/journeys?kind=${loop.value}`}
            className={`dash-panel flex items-baseline justify-between p-3 ${
              kind === loop.value ? "border-accent/50 bg-accent/[0.05]" : ""
            }`}
          >
            <span className="dash-label">{loop.label}</span>
            <span className="readout text-[1.3rem] leading-none text-ink">
              {counts[loop.value] ?? 0}
            </span>
          </Link>
        ))}
      </div>

      <form className="mb-4 flex flex-wrap items-end gap-2" action="/dashboard/journeys">
        <div>
          <label htmlFor="kind" className="dash-label block">
            Kind
          </label>
          <select
            id="kind"
            name="kind"
            defaultValue={kind}
            className="mt-1 h-9 border border-ink/15 bg-paper px-2 text-[12.5px]"
          >
            {LOOP_KINDS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="clinician" className="dash-label block">
            Ordering clinician
          </label>
          <select
            id="clinician"
            name="clinician"
            defaultValue={clinicianFilter}
            className="mt-1 h-9 border border-ink/15 bg-paper px-2 text-[12.5px]"
          >
            <option value="all">All clinicians</option>
            {db.clinicians.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="age" className="dash-label block">
            Older than
          </label>
          <select
            id="age"
            name="age"
            defaultValue={searchParams.age ?? "0"}
            className="mt-1 h-9 border border-ink/15 bg-paper px-2 text-[12.5px]"
          >
            <option value="0">Any age</option>
            <option value="3">3 days</option>
            <option value="7">7 days</option>
            <option value="14">14 days</option>
          </select>
        </div>
        <button
          type="submit"
          className="h-9 border border-ink/20 px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/50 hover:text-ink"
        >
          Filter
        </button>
        <Link
          href="/dashboard/journeys"
          className="h-9 px-2 py-2.5 text-[11px] text-ink-mute hover:text-ink"
        >
          Clear
        </Link>
      </form>

      <Panel>
        {findings.length === 0 ? (
          <Empty>No open loops match this filter. That is a good sign — run the agents to recheck.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Patient</th>
                  <th>Loop</th>
                  <th>What happened</th>
                  <th>Clinician</th>
                  <th>Raised</th>
                </tr>
              </thead>
              <tbody>
                {findings.map((finding) => {
                  const order =
                    finding.entity_type === "order"
                      ? db.orders.find((o) => o.id === finding.entity_id)
                      : null;
                  return (
                    <tr key={finding.id}>
                      <td>
                        <SeverityBadge severity={finding.severity as Severity} />
                      </td>
                      <td>
                        <Link
                          href={`/dashboard/patients/${finding.patient_id}`}
                          className="text-ink hover:text-accent-text"
                        >
                          {patientName(finding.patient_id)}
                        </Link>
                      </td>
                      <td>
                        <KindBadge kind={finding.kind} />
                      </td>
                      <td className="max-w-[380px] text-[12.5px] leading-snug text-ink-soft">
                        {finding.summary}
                      </td>
                      <td className="text-[12px] text-ink-mute">
                        {order ? clinicianName(order.ordering_clinician_id) : "—"}
                      </td>
                      <td className="readout whitespace-nowrap text-[11px] text-ink-mute">
                        {relative(finding.created_at, now)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">
        A result that is received but not reviewed is routed by the clinician-created rules in{" "}
        <Link href="/dashboard/rules" className="underline decoration-ink/30 underline-offset-2">
          Routing rules
        </Link>
        . The agent reads the lab&apos;s flag field, never the result text.
      </p>
    </div>
  );
}
