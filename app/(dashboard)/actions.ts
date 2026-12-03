"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/server";
import { advanceDemoClock, mutateDb, resetDb, rowBase, setDemoOffset } from "@/lib/db/mock-store";
import { writeAudit } from "@/lib/audit";
import { decideApproval, bulkApproveReminders } from "@/lib/agents/approvals";
import { ensureAgentBootstrap, runAllAgents, runSingleAgent } from "@/lib/agents/bootstrap";
import { handleInbound } from "@/lib/messaging/inbound";
import { updateAppointmentStatus, rescheduleAppointment } from "@/lib/agents/scheduler/service";
import { offerCancelledAppointment } from "@/lib/agents/noshow";
import { assertDemoSafety } from "@/lib/env";
import type { AgentKey, LabFlag, Role } from "@/lib/db/types";

function refresh(path = "/dashboard") {
  revalidatePath("/dashboard", "layout");
  revalidatePath(path);
}

export async function advanceTimeAction(formData: FormData): Promise<void> {
  assertDemoSafety();
  const session = requireSession();
  const amount = String(formData.get("amount") ?? "1h");
  const ms =
    amount === "1w" ? 7 * 86_400_000 : amount === "1d" ? 86_400_000 : 3_600_000;
  advanceDemoClock(ms);
  await runAllAgents(session.profileId);
  refresh();
}

export async function jumpClockAction(formData: FormData): Promise<void> {
  assertDemoSafety();
  const session = requireSession();
  setDemoOffset(Number(formData.get("offset") ?? 0));
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "demo.clock_jump",
    entityType: "clinic",
    entityId: session.clinicId,
    after: { offset_ms: Number(formData.get("offset") ?? 0) },
  });
  refresh();
}

export async function resetDemoAction(): Promise<void> {
  assertDemoSafety();
  const session = requireSession();
  if (session.role !== "owner") redirect("/dashboard?denied=1");
  resetDb();
  await ensureAgentBootstrap();
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "demo.reset",
    entityType: "clinic",
    entityId: session.clinicId,
    after: null,
  });
  refresh();
  redirect("/dashboard?reset=1");
}

export async function runAgentAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const key = String(formData.get("key") ?? "all");
  if (key === "all") await runAllAgents(session.profileId);
  else await runSingleAgent(key, session.profileId);
  refresh();
}

export async function decideApprovalAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "approved") as
    | "approved"
    | "edited"
    | "rejected";
  const note = String(formData.get("note") ?? "").trim();
  const editedPreview = String(formData.get("editedPreview") ?? "").trim();
  await decideApproval({
    approvalId: id,
    decision,
    profileId: session.profileId,
    note: note || undefined,
    editedPreview: editedPreview || undefined,
  });
  refresh("/dashboard/approvals");
}

export async function bulkApproveAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role === "billing") redirect("/dashboard/approvals?denied=1");
  const ids = formData.getAll("ids").map(String);
  await bulkApproveReminders({ approvalIds: ids, profileId: session.profileId });
  refresh("/dashboard/approvals");
}

export async function simulateReplyAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const patientId = String(formData.get("patientId") ?? "");
  const body = String(formData.get("preset") || formData.get("body") || "").trim();
  if (!patientId || !body) redirect("/dashboard/outbox?empty=1");
  await handleInbound({ patientId, body });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "outbox.simulated_reply",
    entityType: "patient",
    entityId: patientId,
    after: { body },
  });
  refresh("/dashboard/outbox");
}

export async function toggleAgentAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner") redirect("/dashboard/agents?denied=1");
  const key = String(formData.get("key") ?? "") as AgentKey;
  const enabled = String(formData.get("enabled") ?? "true") === "true";
  mutateDb((db) => {
    const agent = db.agents.find((a) => a.key === key);
    if (agent) agent.enabled = enabled;
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: enabled ? "agent.enabled" : "agent.disabled",
    entityType: "agent",
    entityId: key,
    after: { enabled },
  });
  refresh("/dashboard/agents");
}

export async function saveAgentSettingsAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner") redirect("/dashboard/agents?denied=1");
  const key = String(formData.get("key") ?? "") as AgentKey;
  const lab = Number(formData.get("lab_days") ?? 3);
  const imaging = Number(formData.get("imaging_days") ?? 7);
  const referral = Number(formData.get("referral_days") ?? 21);
  if (![lab, imaging, referral].every((n) => Number.isFinite(n) && n >= 1 && n <= 90)) {
    redirect("/dashboard/agents?invalid=1");
  }
  mutateDb((db) => {
    const agent = db.agents.find((a) => a.key === key);
    if (agent) agent.settings = { thresholds: { lab, imaging, referral } };
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "agent.settings_updated",
    entityType: "agent",
    entityId: key,
    after: { lab, imaging, referral },
  });
  refresh("/dashboard/agents");
}

export async function createTemplateAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner" && session.role !== "clinician") {
    redirect("/dashboard/templates?denied=1");
  }
  const key = String(formData.get("key") ?? "").trim();
  const channel = String(formData.get("channel") ?? "sms") as "sms" | "email";
  const language = String(formData.get("language") ?? "en") as "en" | "es";
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!key || !body) redirect("/dashboard/templates?invalid=1");
  if (channel === "sms" && !body.includes("Reply STOP to opt out.")) {
    redirect("/dashboard/templates?invalid=stop");
  }
  mutateDb((db) => {
    db.message_templates.push({
      ...rowBase(db.clinics[0].id),
      key,
      channel,
      language,
      subject: channel === "email" ? subject || null : null,
      body,
      approved_by: null,
      approved_at: null,
    });
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "template.created",
    entityType: "message_template",
    entityId: `${key}:${language}`,
    after: { channel, language },
  });
  refresh("/dashboard/templates");
}

export async function approveTemplateAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner" && session.role !== "clinician") {
    redirect("/dashboard/templates?denied=1");
  }
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    const template = db.message_templates.find((t) => t.id === id);
    if (template) {
      template.approved_by = session.profileId;
      template.approved_at = new Date().toISOString();
    }
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "template.approved",
    entityType: "message_template",
    entityId: id,
    after: { approved: true },
  });
  refresh("/dashboard/templates");
}

export async function createRuleAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner" && session.role !== "clinician") {
    redirect("/dashboard/rules?denied=1");
  }
  const name = String(formData.get("name") ?? "").trim();
  const flag = String(formData.get("lab_flag") ?? "abnormal") as LabFlag;
  const priority = String(formData.get("priority") ?? "high") as "high" | "urgent" | "warn" | "info";
  const routeTo = String(formData.get("route_to") ?? "ordering_clinician") as
    | "ordering_clinician"
    | "front_desk";
  if (!name) redirect("/dashboard/rules?invalid=1");
  mutateDb((db) => {
    db.routing_rules.push({
      ...rowBase(db.clinics[0].id),
      created_by: session.profileId,
      name,
      condition: { lab_flag: flag },
      action: { route_to: routeTo, priority },
      active: true,
    });
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "routing_rule.created",
    entityType: "routing_rule",
    entityId: name,
    after: { flag, priority, routeTo },
  });
  refresh("/dashboard/rules");
}

export async function toggleRuleAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner" && session.role !== "clinician") {
    redirect("/dashboard/rules?denied=1");
  }
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    const rule = db.routing_rules.find((r) => r.id === id);
    if (rule) rule.active = !rule.active;
  });
  refresh("/dashboard/rules");
}

export async function appointmentAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role === "billing") redirect("/dashboard/appointments?denied=1");
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (action === "check_in") {
    updateAppointmentStatus(id, "checked_in", { type: "user", id: session.profileId });
  } else if (action === "no_show") {
    updateAppointmentStatus(id, "no_show", { type: "user", id: session.profileId });
  } else if (action === "cancel") {
    updateAppointmentStatus(id, "cancelled", { type: "user", id: session.profileId });
    offerCancelledAppointment(id);
  }
  refresh("/dashboard/appointments");
}

export async function rescheduleAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const id = String(formData.get("id") ?? "");
  const startsAt = String(formData.get("startsAt") ?? "");
  if (!id || !startsAt) redirect("/dashboard/appointments?invalid=1");
  const result = rescheduleAppointment({
    appointmentId: id,
    startsAt,
    actorId: session.profileId,
  });
  refresh("/dashboard/appointments");
  if (!result.ok) redirect(`/dashboard/appointments?error=${encodeURIComponent(result.error)}`);
}

export async function completeTaskAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    const task = db.tasks.find((t) => t.id === id);
    if (task) {
      task.status = "done";
      task.updated_at = new Date().toISOString();
    }
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "task.completed",
    entityType: "task",
    entityId: id,
    after: { status: "done" },
  });
  refresh();
}

export async function markFindingResolvedAction(formData: FormData): Promise<void> {
  const session = requireSession();
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    const finding = db.agent_findings.find((f) => f.id === id);
    if (finding) {
      finding.status = "resolved";
      finding.updated_at = new Date().toISOString();
    }
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "finding.resolved",
    entityType: "agent_finding",
    entityId: id,
    after: { status: "resolved" },
  });
  refresh();
}

export async function updateClinicAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner") redirect("/dashboard/settings?denied=1");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!name || !phone) redirect("/dashboard/settings?invalid=1");
  mutateDb((db) => {
    const clinicRow = db.clinics[0];
    clinicRow.name = name;
    clinicRow.phone = phone;
    clinicRow.updated_at = new Date().toISOString();
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "clinic.updated",
    entityType: "clinic",
    entityId: session.clinicId,
    after: { name, phone },
  });
  refresh("/dashboard/settings");
}

export async function updateStaffRoleAction(formData: FormData): Promise<void> {
  const session = requireSession();
  if (session.role !== "owner") redirect("/dashboard/settings?denied=1");
  const profileId = String(formData.get("profileId") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!["owner", "clinician", "front_desk", "billing"].includes(role)) {
    redirect("/dashboard/settings?invalid=1");
  }
  mutateDb((db) => {
    const person = db.profiles.find((p) => p.id === profileId);
    if (person) person.role = role;
  });
  writeAudit({
    actorType: "user",
    actorId: session.profileId,
    action: "staff.role_changed",
    entityType: "profile",
    entityId: profileId,
    after: { role },
  });
  refresh("/dashboard/settings");
}


/** Drag-and-drop reschedule from the appointments board. */
export async function moveAppointmentAction(appointmentId: string, startsAt: string): Promise<void> {
  const session = requireSession();
  if (session.role === "billing") return;
  const result = rescheduleAppointment({
    appointmentId,
    startsAt,
    actorId: session.profileId,
  });
  refresh("/dashboard/appointments");
  if (!result.ok) redirect(`/dashboard/appointments?error=${encodeURIComponent(result.error)}`);
}
