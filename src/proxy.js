import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic route guard: unauthenticated visitors are sent to /login (with a
 * redirect back), logged-in users skip the auth pages. Role checks happen in
 * the dashboard layout and, authoritatively, on the Express API.
 */
export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request));

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/payment") || pathname === "/become-partner/apply") {
    if (!hasSession) {
      const url = new URL("/login", request.url);
      url.searchParams.set("redirect", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  if ((pathname === "/login" || pathname === "/register") && hasSession) {
    return NextResponse.redirect(new URL("/auth/redirect", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*", "/login", "/register", "/become-partner/apply"],
};
