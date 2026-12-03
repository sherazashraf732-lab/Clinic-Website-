import { getDb, mutateDb, rowBase } from "@/lib/db/mock-store";
import { writeAudit } from "@/lib/audit";
import { ai } from "@/lib/ai";
import { sendExternalMessage } from "@/lib/messaging";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "../types";
import type { Approval, DailySummary } from "@/lib/db/types";
import { buildMetrics, templateNarrative } from "./rules";

/**
 * Owner Daily Summary. Numbers come only from buildMetrics; the optional model
 * receives that JSON and writes a short narrative, validated for grounded numbers.
 */

const summary: Agent = {
  key: "summary",
  name: "Owner Daily Summary",
  defaultSchedule: "0 7 * * *",

  async detect(ctx: AgentContext): Promise<FindingInput[]> {
    const db = getDb();
    const metrics = buildMetrics(db, ctx.now, ctx.timezone);
    const already = db.daily_summaries.some((row) => row.for_date === metrics.date);
    if (already) return [];
    return [
      {
        entityType: "daily_summary",
        entityId: metrics.date,
        patientId: null,
        kind: "daily_summary",
        severity: metrics.urgentItems.length ? "warn" : "info",
        summary: `Daily summary ready for ${metrics.date}: ${metrics.visitsCompleted} visits, ${metrics.noShows} no-shows, ${metrics.urgentItems.length} urgent items.`,
        details: { metrics },
        dedupeKey: `summary:daily:${metrics.date}`,
      },
    ];
  },

  async propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]> {
    const metrics = finding.details.metrics as ReturnType<typeof buildMetrics>;
    const fallback = templateNarrative(metrics);
    const { narrative, source } = await ai.writeNarrative({ metrics, fallback });
    if (source === "template") {
      // Kept deliberately: a fallback narrative is the expected path in demo mode.
    }
    const owner = getDb().profiles.find((p) => p.role === "owner");
    if (!owner) return [];

    return [
      {
        actionType: "send_message",
        payload: {
          internal: true,
          ownerEmail: owner.email,
          forDate: metrics.date,
          metrics,
          narrative,
          narrativeSource: source,
        },
        preview: `Email to ${owner.email}:\n\n${narrative}`,
        auto: true,
      },
    ];
  },

  async execute(ctx: AgentContext, approval: Approval): Promise<void> {
    const payload = approval.payload as {
      ownerEmail: string;
      forDate: string;
      metrics: Record<string, unknown>;
      narrative: string;
      narrativeSource: "template" | "ai";
    };

    const existing = getDb().daily_summaries.find((row) => row.for_date === payload.forDate);
    let summaryRow: DailySummary;
    if (existing) {
      summaryRow = existing;
    } else {
      summaryRow = mutateDb((db) => {
        const row: DailySummary = {
          ...rowBase(db.clinics[0].id),
          for_date: payload.forDate,
          metrics: payload.metrics,
          narrative: payload.narrative,
          delivered_at: ctx.now.toISOString(),
        };
        db.daily_summaries.push(row);
        return row;
      });
    }

    await sendExternalMessage({
      to: payload.ownerEmail,
      channel: "email",
      subject: `Northfield daily summary — ${payload.forDate}`,
      body: payload.narrative,
      templateKey: "owner_daily_summary",
      approvalId: approval.id,
      agentRunId: ctx.runId,
      at: ctx.now,
    });

    writeAudit({
      actorType: "agent",
      actorId: "summary",
      action: "summary.generated",
      entityType: "daily_summary",
      entityId: summaryRow.id,
      after: { for_date: payload.forDate, narrative_source: payload.narrativeSource },
      at: ctx.now.toISOString(),
    });
  },
};

export default summary;
