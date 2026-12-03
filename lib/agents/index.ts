import scheduler from "./scheduler";
import journey from "./journey";
import noshow from "./noshow";
import revenue from "./revenue";
import summary from "./summary";
import type { Agent } from "./types";
import type { AgentKey } from "@/lib/db/types";

/**
 * Agent registry. Order matters for the demo: schedule and journey first, the
 * summary last so it can count the findings the others just raised.
 */
export const agents: Agent[] = [scheduler, journey, noshow, revenue, summary];

export const agentMap: Record<AgentKey, Agent> = {
  scheduler,
  journey,
  noshow,
  revenue,
  summary,
};

export function getAgent(key: string): Agent | undefined {
  return agents.find((agent) => agent.key === key);
}

export { runAgent } from "./core";
export type { Agent, AgentContext } from "./types";
