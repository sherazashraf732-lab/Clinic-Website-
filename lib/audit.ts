import { mutateDb, rowBase } from "@/lib/db/mock-store";
import type { AuditLog } from "@/lib/db/types";

/**
 * Every agent run, finding, approval decision and outbound message writes here.
 * Nothing in the product may bypass this helper.
 */
export function writeAudit(input: {
  actorType: AuditLog["actor_type"];
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  at?: string;
}): AuditLog {
  return mutateDb((db) => {
    const row: AuditLog = {
      ...rowBase(db.clinics[0].id),
      actor_type: input.actorType,
      actor_id: input.actorId,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId,
      before: input.before ?? null,
      after: input.after ?? null,
      at: input.at ?? new Date().toISOString(),
    };
    db.audit_log.push(row);
    return row;
  });
}
