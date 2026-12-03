import { getDb } from "@/lib/db/mock-store";
import { clinicNow } from "@/lib/db/mock-store";
import { runAgent, agents } from "./index";
import type { AgentKey } from "@/lib/db/types";

/**
 * First-run bootstrap: a fresh demo database has no findings, so the dashboard
 * would look empty. Running the agents once at the simulated time fills the
 * approvals inbox exactly as the scheduled jobs would.
 */
let bootstrapping: Promise<void> | null = null;

export async function ensureAgentBootstrap(): Promise<void> {
  if (getDb().agent_runs.length > 0) return;
  if (bootstrapping) return bootstrapping;
  bootstrapping = (async () => {
    for (const agent of agents) {
      await runAgent(agent, getDb().clinics[0].id, { now: clinicNow(), actorId: "bootstrap" });
    }
  })();
  try {
    await bootstrapping;
  } finally {
    bootstrapping = null;
  }
}

export async function runAllAgents(actorId: string): Promise<Array<{ key: AgentKey; newFindings: number }>> {
  const results: Array<{ key: AgentKey; newFindings: number }> = [];
  for (const agent of agents) {
    const run = await runAgent(agent, getDb().clinics[0].id, {
      now: clinicNow(),
      actorId,
    });
    results.push({ key: agent.key, newFindings: run.stats.new_findings ?? 0 });
  }
  return results;
}

export async function runSingleAgent(key: string, actorId: string) {
  const agent = agents.find((a) => a.key === key);
  if (!agent) return null;
  return runAgent(agent, getDb().clinics[0].id, { now: clinicNow(), actorId });
}
