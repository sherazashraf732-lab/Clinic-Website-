import { buildContext, markFinding } from "./core";
import { agentMap } from "./index";
import { getDb, mutateDb } from "@/lib/db/mock-store";
import { writeAudit } from "@/lib/audit";
import type { Approval } from "@/lib/db/types";

/**
 * Approval decisions. This is the only path that lets an agent action leave the
 * clinic. It re-checks state inside the agent's `execute`, which is idempotent.
 */

export type ApprovalDecision = "approved" | "edited" | "rejected";

export async function decideApproval(input: {
  approvalId: string;
  decision: ApprovalDecision;
  profileId: string;
  note?: string;
  editedPreview?: string;
}): Promise<{ ok: true; approval: Approval } | { ok: false; error: string }> {
  const db = getDb();
  const current = db.approvals.find((a) => a.id === input.approvalId);
  if (!current) return { ok: false, error: "Approval not found." };
  if (current.status !== "pending") {
    return { ok: false, error: "This item has already been decided." };
  }

  const before = { status: current.status, preview: current.preview };
  const edited = input.decision === "edited" ? input.editedPreview?.trim() : undefined;
  if (input.decision === "edited" && !edited) {
    return { ok: false, error: "An edited approval needs new text." };
  }

  const payload = { ...current.payload };
  if (edited) {
    payload.body = edited;
  }

  const updated = mutateDb((state) => {
    const row = state.approvals.find((a) => a.id === input.approvalId);
    if (!row) return null;
    row.status = input.decision;
    row.decided_by = input.profileId;
    row.decided_at = new Date().toISOString();
    row.decision_note = input.note ?? null;
    row.preview = edited ?? row.preview;
    row.payload = payload;
    row.updated_at = new Date().toISOString();
    return row;
  });
  if (!updated) return { ok: false, error: "Approval not found." };

  writeAudit({
    actorType: "user",
    actorId: input.profileId,
    action: `approval.${input.decision}`,
    entityType: "approval",
    entityId: updated.id,
    before: before as unknown as Record<string, unknown>,
    after: {
      status: updated.status,
      preview: updated.preview,
      note: input.note ?? null,
    },
  });

  if (input.decision === "rejected") {
    markFinding(updated.finding_id, "dismissed");
    return { ok: true, approval: updated };
  }

  const agent = agentMap[updated.agent_key];
  if (!agent) return { ok: false, error: "Unknown agent for this approval." };
  const latestRun = getDb()
    .agent_runs.filter((run) => run.agent_key === updated.agent_key)
    .sort((a, b) => b.started_at.localeCompare(a.started_at))[0];
  const ctx = buildContext({ settings: getDb().agents.find((a) => a.key === updated.agent_key)?.settings });
  ctx.runId = latestRun?.id ?? ctx.runId;

  try {
    await agent.execute(ctx, { ...updated, payload });
    markFinding(updated.finding_id, "actioned");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action failed";
    writeAudit({
      actorType: "system",
      actorId: "approval-executor",
      action: "approval.execute_failed",
      entityType: "approval",
      entityId: updated.id,
      after: { error: message },
    });
    return { ok: false, error: message };
  }

  return { ok: true, approval: updated };
}

/** Bulk approve is allowed only for template reminders, never for record changes. */
export async function bulkApproveReminders(input: {
  approvalIds: string[];
  profileId: string;
}): Promise<{ approved: number; skipped: number }> {
  let approved = 0;
  let skipped = 0;
  for (const id of input.approvalIds) {
    const row = getDb().approvals.find((a) => a.id === id);
    if (!row || row.status !== "pending" || row.action_type !== "send_message") {
      skipped += 1;
      continue;
    }
    const result = await decideApproval({
      approvalId: id,
      decision: "approved",
      profileId: input.profileId,
      note: "Bulk approved template reminder.",
    });
    if (result.ok) approved += 1;
    else skipped += 1;
  }
  return { approved, skipped };
}
