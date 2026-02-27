import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Only /my-prompts requires auth. Guests can use /chat (read-only, no persistence).
const protectedRoutes = ["/my-prompts"];
const authRoutes = ["/signin", "/signup"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  const sessionCookie = request.cookies.get("better-auth.session_token");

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
