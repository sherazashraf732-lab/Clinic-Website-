import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { AUTH_SECRET } from "@/lib/env";
import type { Role } from "@/lib/db/types";

/**
 * Staff sessions.
 *
 * The demo signs a small JSON payload with HMAC-SHA256 and stores it in an
 * httpOnly cookie. In production this layer is replaced by Supabase Auth
 * (`@supabase/ssr`), but the shape of `Session` — clinic, profile, role — stays.
 *
 * TODO(prod): use Supabase Auth sessions and read profiles via RLS. Rotate
 * AUTH_SECRET, set Secure cookies, and add session revocation.
 */

export const SESSION_COOKIE = "nf_staff";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

export interface Session {
  profileId: string;
  userId: string;
  clinicId: string;
  email: string;
  name: string;
  role: Role;
  exp: number;
}

function sign(payload: string): string {
  return createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
}

export function encodeSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined | null): Session | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (!session.exp || session.exp < Math.floor(Date.now() / 1000)) return null;
    return session;
  } catch {
    return null;
  }
}

export function createSessionCookie(session: Omit<Session, "exp">): {
  name: string;
  value: string;
  options: {
    httpOnly: true;
    sameSite: "lax";
    path: string;
    maxAge: number;
    secure: boolean;
  };
} {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return {
    name: SESSION_COOKIE,
    value: encodeSession({ ...session, exp }),
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
      secure: process.env.NODE_ENV === "production",
    },
  };
}

export function readSession(): Session | null {
  return decodeSession(cookies().get(SESSION_COOKIE)?.value);
}

export function cookieName(): string {
  return SESSION_COOKIE;
}
