import { auth } from "./auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"

/** Use in Server Components */
export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() })
}

/** Redirect to login if not authenticated (Server Component) */
export async function requireAuth() {
  const session = await getServerSession()
  if (!session) redirect("/auth/login")
  return session
}

/** Redirect if not admin/staff (Server Component) */
export async function requireAdmin() {
  const session = await requireAuth()
  if (session.user.role !== "admin" && session.user.role !== "staff") redirect("/")
  return session
}

/** Use in API Route handlers */
export async function getSessionFromRequest(req: NextRequest) {
  return auth.api.getSession({ headers: req.headers })
}

/** API guard — returns 401 response if not authenticated */
export async function requireApiAuth(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) {
    return { session: null, error: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }) }
  }
  return { session, error: null }
}

/** API guard — returns 403 if not admin/staff */
export async function requireApiAdmin(req: NextRequest) {
  const { session, error } = await requireApiAuth(req)
  if (error) return { session: null, error }
  if (session!.user.role !== "admin" && session!.user.role !== "staff") {
    return { session: null, error: new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 }) }
  }
  return { session, error: null }
}
