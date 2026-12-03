import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "nf_staff";

/**
 * Edge gate for the dashboard. It only checks that a session cookie exists —
 * signature and role checks happen server-side in lib/auth/server.ts.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!pathname.startsWith("/dashboard")) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
