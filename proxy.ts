import { NextResponse, type NextRequest } from "next/server"
import { getSessionFromRequest } from "@/lib/auth-helpers"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Protect all /admin/* routes
  if (pathname.startsWith("/admin")) {
    const session = await getSessionFromRequest(request)
    if (!session)
      return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(pathname)}`, request.url))
    if (session.user.role !== "admin" && session.user.role !== "staff")
      return NextResponse.redirect(new URL("/", request.url))
  }

  // ── Redirect already-authenticated users away from auth pages
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    const session = await getSessionFromRequest(request)
    if (session) {
      const redirect = request.nextUrl.searchParams.get("redirect") ?? "/"
      return NextResponse.redirect(new URL(redirect, request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
}
