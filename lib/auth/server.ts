import { redirect } from "next/navigation";
import { readSession, type Session } from "./session";
import { profile } from "@/lib/db/repo";
import type { Role } from "@/lib/db/types";

export { ROLE_LABELS, ROLE_PAGES } from "./roles";

/**
 * Server-side access control. Middleware only checks that a cookie exists; the
 * signature and role are verified here on every render and every mutation.
 */

export function getSession(): Session | null {
  return readSession();
}

export function requireSession(): Session {
  const session = getSession();
  if (!session) redirect("/login?next=/dashboard");
  return session;
}

export function hasRole(session: Session, roles: Role[]): boolean {
  return roles.includes(session.role);
}

export function requireRole(roles: Role[]): Session {
  const session = requireSession();
  if (!hasRole(session, roles)) redirect("/dashboard?denied=1");
  return session;
}

export function currentStaffName(session: Session): string {
  return profile(session.profileId)?.full_name ?? session.name;
}
