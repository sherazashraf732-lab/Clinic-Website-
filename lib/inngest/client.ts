import { Inngest } from "inngest";

/**
 * Inngest client. Scheduled and event jobs run agents without a server, using
 * the same `runAgent` wrapper as the dashboard's "Run now" button.
 *
 * No key is required for the local dev server. In production, set
 * INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY.
 */
export const inngest = new Inngest({ id: "northfield-agents" });

export type AgentRunEvent = {
  name: "agent/run";
  data: { key: string; clinicId?: string };
};
