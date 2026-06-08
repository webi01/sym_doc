import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Only /my-prompts and /admin require auth. Guests can use /chat (read-only, no persistence).
const protectedRoutes = ["/my-prompts", "/admin"];
const authRoutes = ["/signin", "/signup"];

function getSessionCookie(request: NextRequest) {
  // Better Auth uses "__Secure-" prefix when baseURL is HTTPS or in production.
  // Check both variants so middleware works in dev and deployed environments.
  return (
    request.cookies.get("better-auth.session_token") ??
    request.cookies.get("__Secure-better-auth.session_token")
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  const sessionCookie = getSessionCookie(request);

  if (isProtectedRoute && !sessionCookie) {
    const url = new URL("/signin", request.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && sessionCookie) {
    const redirectUrl = new URL("/chat", request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
