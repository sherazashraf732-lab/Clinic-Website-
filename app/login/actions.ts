"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionCookie } from "@/lib/auth/session";
import { profileByEmail } from "@/lib/db/repo";
import { DEMO_PASSWORDS } from "@/lib/env";
import { writeAudit } from "@/lib/audit";
import type { Role } from "@/lib/db/types";
import { assertDemoSafety } from "@/lib/env";

const DEMO_ROLES: Role[] = ["owner", "clinician", "front_desk", "billing"];

export async function loginWithPassword(formData: FormData): Promise<void> {
  assertDemoSafety();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");
  const staff = profileByEmail(email);
  if (!staff || staff.demo_password !== password) {
    redirect(`/login?error=1&next=${encodeURIComponent(next)}`);
  }
  const cookie = createSessionCookie({
    profileId: staff.id,
    userId: staff.user_id,
    clinicId: staff.clinic_id,
    email: staff.email,
    name: staff.full_name,
    role: staff.role,
  });
  cookies().set(cookie.name, cookie.value, cookie.options);
  writeAudit({
    actorType: "user",
    actorId: staff.id,
    action: "auth.login",
    entityType: "profile",
    entityId: staff.id,
    after: { method: "password" },
  });
  redirect(next.startsWith("/dashboard") ? next : "/dashboard");
}

export async function loginAsDemo(formData: FormData): Promise<void> {
  assertDemoSafety();
  const role = String(formData.get("role") ?? "") as Role;
  if (!DEMO_ROLES.includes(role)) redirect("/login?error=1");
  const staff = profileByEmail(
    role === "owner"
      ? "owner@northfield.example"
      : role === "clinician"
        ? "clinician@northfield.example"
        : role === "front_desk"
          ? "frontdesk@northfield.example"
          : "billing@northfield.example",
  );
  if (!staff) redirect("/login?error=1");
  const expected = DEMO_PASSWORDS[role];
  if (staff.demo_password !== expected) redirect("/login?error=1");

  const cookie = createSessionCookie({
    profileId: staff.id,
    userId: staff.user_id,
    clinicId: staff.clinic_id,
    email: staff.email,
    name: staff.full_name,
    role: staff.role,
  });
  cookies().set(cookie.name, cookie.value, cookie.options);
  writeAudit({
    actorType: "user",
    actorId: staff.id,
    action: "auth.login",
    entityType: "profile",
    entityId: staff.id,
    after: { method: "demo" },
  });
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  const cookieStore = cookies();
  const token = cookieStore.get("nf_staff")?.value;
  cookieStore.delete("nf_staff");
  if (token) {
    writeAudit({
      actorType: "user",
      actorId: "session",
      action: "auth.logout",
      entityType: "profile",
      entityId: "self",
      after: null,
    });
  }
  redirect("/login");
}
