import type {
  AgentKey,
  Approval,
  ApprovalAction,
  ClinicDb,
  FindingSeverity,
  Role,
} from "@/lib/db/types";

/**
 * The agent contract. `detect` and `propose` must be deterministic given the
 * data and the injected `now`; no language model participates in either.
 */
export interface AgentContext {
  clinicId: string;
  now: Date;
  timezone: string;
  db: ClinicDb;
  runId: string;
  settings: Record<string, unknown>;
}

export interface FindingInput {
  entityType: string;
  entityId: string;
  patientId: string | null;
  kind: string;
  severity: FindingSeverity;
  summary: string;
  details: Record<string, unknown>;
  /** Stable across runs so the same problem is never raised twice. */
  dedupeKey: string;
}

export interface Finding extends FindingInput {
  id: string;
  agentKey: AgentKey;
  runId: string;
}

export interface ActionInput {
  actionType: ApprovalAction;
  payload: Record<string, unknown>;
  preview: string;
  /** Auto-actions skip the inbox (approved template + consent only). */
  auto?: boolean;
  task?: {
    title: string;
    detail: string;
    assignedRole: Role;
    priority: "low" | "normal" | "high" | "urgent";
    dueAt: Date;
  };
}

export interface AgentRunOptions {
  now?: Date;
  actorId?: string;
}

export interface Agent {
  key: AgentKey;
  name: string;
  defaultSchedule: string;
  detect(ctx: AgentContext): Promise<FindingInput[]>;
  propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]>;
  execute(ctx: AgentContext, approval: Approval): Promise<void>;
}
