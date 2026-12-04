import { clinicNow, getDb, mutateDb, newId, rowBase } from "@/lib/db/mock-store";
import { clinic } from "@/lib/db/repo";
import { writeAudit } from "@/lib/audit";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "./types";
import type { AgentFinding, AgentRun, Approval, Task } from "@/lib/db/types";

/**
 * Run wrapper. One run = one agent_runs row, deduped findings, proposed actions,
 * audit rows and stats. Nothing here calls a model; detection is pure SQL/code.
 */

export function buildContext(input: { now?: Date; settings?: Record<string, unknown> }): AgentContext {
  const clinicRow = clinic();
  return {
    clinicId: clinicRow.id,
    now: input.now ?? clinicNow(),
    timezone: clinicRow.timezone,
    db: getDb(),
    runId: newId(),
    settings: input.settings ?? {},
  };
}

function insertRun(ctx: AgentContext, agent: Agent): AgentRun {
  return mutateDb((db) => {
    const row: AgentRun = {
      ...rowBase(ctx.clinicId),
      agent_key: agent.key,
      started_at: ctx.now.toISOString(),
      finished_at: null,
      status: "running",
      stats: {},
      error: null,
    };
    db.agent_runs.push(row);
    return row;
  });
}

export async function runAgent(
  agent: Agent,
  clinicId: string,
  options: { now?: Date; actorId?: string } = {},
): Promise<AgentRun> {
  const clinicRow = clinic();
  const ctx = buildContext({ now: options.now, settings: {} });
  ctx.clinicId = clinicRow.id;
  const agentRow = getDb().agents.find((a) => a.key === agent.key);
  ctx.settings = agentRow?.settings ?? {};

  const run = insertRun(ctx, agent);
  ctx.runId = run.id;

  writeAudit({
    actorType: "agent",
    actorId: agent.key,
    action: "agent.run.started",
    entityType: "agent_run",
    entityId: run.id,
    after: { at: ctx.now.toISOString() },
    at: ctx.now.toISOString(),
  });

  let detected = 0;
  let newFindings = 0;
  let approvalsCreated = 0;
  let autoActions = 0;

  try {
    const inputs = await agent.detect(ctx);
    detected = inputs.length;

    const existing = new Set(
      getDb()
        .agent_findings.filter((f) => f.clinic_id === clinicId)
        .map((f) => f.dedupe_key),
    );

    for (const input of inputs) {
      if (existing.has(input.dedupeKey)) continue;
      existing.add(input.dedupeKey);

      const findingRow = insertFinding(ctx, agent, input);
      newFindings += 1;

      const actions = await agent.propose(ctx, toFinding(findingRow, agent));
      for (const action of actions) {
        if (action.task) createTask(ctx, action, findingRow.id);
        if (action.auto) {
          const approval = insertApproval(ctx, agent, findingRow.id, action, "approved");
          await agent.execute(ctx, approval);
          autoActions += 1;
        } else if (action.actionType === "staff_call") {
          // An internal task does not leave the clinic, so it needs no approval.
        } else {
          insertApproval(ctx, agent, findingRow.id, action, "pending");
          approvalsCreated += 1;
        }
      }
    }

    const finished: AgentRun = mutateDb((db) => {
      const row = db.agent_runs.find((r) => r.id === run.id);
      if (!row) throw new Error("run row vanished");
      row.status = "success";
      row.finished_at = new Date(ctx.now.getTime() + 250).toISOString();
      row.stats = { findings: detected, new_findings: newFindings, approvals: approvalsCreated, actions: autoActions };
      return row;
    });

    writeAudit({
      actorType: "agent",
      actorId: agent.key,
      action: "agent.run.completed",
      entityType: "agent_run",
      entityId: run.id,
      after: finished.stats as Record<string, unknown>,
      at: ctx.now.toISOString(),
    });

    return finished;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown agent error";
    const failed: AgentRun = mutateDb((db) => {
      const row = db.agent_runs.find((r) => r.id === run.id);
      if (!row) throw error;
      row.status = "failed";
      row.finished_at = ctx.now.toISOString();
      row.error = message;
      row.stats = { findings: detected, new_findings: newFindings, approvals: approvalsCreated, actions: autoActions };
      return row;
    });
    writeAudit({
      actorType: "agent",
      actorId: agent.key,
      action: "agent.run.failed",
      entityType: "agent_run",
      entityId: run.id,
      after: { error: message },
      at: ctx.now.toISOString(),
    });
    return failed;
  }
}

function toFinding(row: AgentFinding, agent: Agent): Finding {
  return {
    id: row.id,
    agentKey: agent.key,
    runId: row.run_id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    patientId: row.patient_id,
    kind: row.kind,
    severity: row.severity,
    summary: row.summary,
    details: row.details,
    dedupeKey: row.dedupe_key,
  };
}

function insertFinding(ctx: AgentContext, agent: Agent, input: FindingInput): AgentFinding {
  return mutateDb((db) => {
    const row: AgentFinding = {
      ...rowBase(ctx.clinicId),
      agent_key: agent.key,
      run_id: ctx.runId,
      entity_type: input.entityType,
      entity_id: input.entityId,
      patient_id: input.patientId,
      kind: input.kind,
      severity: input.severity,
      summary: input.summary,
      details: input.details,
      status: "open",
      dedupe_key: input.dedupeKey,
    };
    db.agent_findings.push(row);
    return row;
  });
}

function insertApproval(
  ctx: AgentContext,
  agent: Agent,
  findingId: string,
  action: ActionInput,
  status: "pending" | "approved",
): Approval {
  return mutateDb((db) => {
    const row: Approval = {
      ...rowBase(ctx.clinicId),
      finding_id: findingId,
      agent_key: agent.key,
      action_type: action.actionType,
      payload: action.payload,
      preview: action.preview,
      status,
      decided_by: status === "approved" ? "system:auto" : null,
      decided_at: status === "approved" ? ctx.now.toISOString() : null,
      decision_note: status === "approved" ? "Auto-sent from an approved template with consent on file." : null,
    };
    db.approvals.push(row);
    return row;
  });
}

function createTask(ctx: AgentContext, action: ActionInput, findingId: string): Task | null {
  return mutateDb((db) => {
    // Same dedupe idea as agent_findings: an open task with the same role and
    // title is already on the list, so re-running an agent never duplicates it.
    const duplicate = db.tasks.some(
      (t) =>
        t.clinic_id === ctx.clinicId &&
        t.status === "open" &&
        t.assigned_role === action.task!.assignedRole &&
        t.title === action.task!.title,
    );
    if (duplicate) return null;

    const task: Task = {
      ...rowBase(ctx.clinicId),
      assigned_role: action.task!.assignedRole,
      assigned_profile_id: null,
      title: action.task!.title,
      detail: action.task!.detail,
      priority: action.task!.priority,
      due_at: action.task!.dueAt.toISOString(),
      status: "open",
      source_finding_id: findingId,
    };
    db.tasks.push(task);
    return task;
  });
}

export function markFinding(findingId: string | null, status: AgentFinding["status"]): void {
  if (!findingId) return;
  mutateDb((db) => {
    const row = db.agent_findings.find((f) => f.id === findingId);
    if (row) row.status = status;
  });
}
