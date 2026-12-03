import { inngest } from "./client";
import { getDb, clinicNow, currentClinicId } from "@/lib/db/mock-store";
import { agentMap } from "@/lib/agents";
import { runAgent } from "@/lib/agents/core";
import type { AgentKey } from "@/lib/db/types";

/**
 * One cron per agent (matching agents.schedule_cron) plus a few event triggers.
 * Each function is a thin wrapper: the logic lives in lib/agents.
 *
 * Inngest v4 signature: createFunction({ id, triggers }, handler).
 * TODO(prod): load schedules per clinic and fan out to every active clinic.
 */

const CRON: Array<{ key: AgentKey; cron: string }> = [
  { key: "scheduler", cron: "0 */2 * * *" },
  { key: "journey", cron: "0 * * * *" },
  { key: "noshow", cron: "*/15 * * * *" },
  { key: "revenue", cron: "0 6 * * *" },
  { key: "summary", cron: "0 7 * * *" },
];

export const agentCronFunctions = CRON.map(({ key, cron }) =>
  inngest.createFunction(
    {
      id: `agent-${key}`,
      name: `Agent · ${key}`,
      concurrency: { limit: 1 },
      triggers: [{ cron }],
    },
    async ({ step }) => {
      return step.run(`run-${key}`, async () => {
        const enabled =
          getDb().agents.find((agent) => agent.key === key)?.enabled ?? true;
        if (!enabled) return { skipped: true };
        const run = await runAgent(agentMap[key], currentClinicId(), {
          now: clinicNow(),
          actorId: "inngest",
        });
        return {
          runId: run.id,
          status: run.status,
          newFindings: run.stats.new_findings ?? 0,
        };
      });
    },
  ),
);

export const eventFunctions = [
  inngest.createFunction(
    { id: "agent-on-demand", triggers: [{ event: "agent/run" }] },
    async ({ event, step }) => {
      const eventData = event.data as { key?: string } | undefined;
      const key = String(eventData?.key ?? "");
      return step.run("run-agent", async () => {
        const agent = agentMap[key as AgentKey];
        if (!agent) return { skipped: true, reason: "unknown agent" };
        const run = await runAgent(agent, currentClinicId(), {
          now: clinicNow(),
          actorId: "event",
        });
        return { runId: run.id, status: run.status };
      });
    },
  ),
  inngest.createFunction(
    { id: "journey-on-appointment", triggers: [{ event: "appointment/updated" }] },
    async ({ step }) =>
      step.run("journey", async () => {
        const run = await runAgent(agentMap.journey, currentClinicId(), {
          now: clinicNow(),
          actorId: "event",
        });
        return { runId: run.id };
      }),
  ),
  inngest.createFunction(
    { id: "noshow-on-order", triggers: [{ event: "order/updated" }] },
    async ({ step }) =>
      step.run("noshow", async () => {
        const run = await runAgent(agentMap.noshow, currentClinicId(), {
          now: clinicNow(),
          actorId: "event",
        });
        return { runId: run.id };
      }),
  ),
];
