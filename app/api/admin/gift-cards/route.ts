import { db } from "@/lib/db"
import { giftCards } from "@/lib/db/app-schema"
import { apiPaginated, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, ilike, or, sql, desc } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const status = searchParams.get("status")
  const search = searchParams.get("search")

  const offset = (page - 1) * limit

  try {
    const filters: any[] = [eq(giftCards.paymentStatus, "paid")]
    if (status) filters.push(eq(giftCards.status, status as any))
    if (search) {
      filters.push(
        or(
          ilike(giftCards.code, `%${search}%`),
          ilike(giftCards.recipientEmail, `%${search}%`),
          ilike(giftCards.recipientName, `%${search}%`)
        )
      )
    }

    const whereClause = and(...filters)

    const data = await db.query.giftCards.findMany({
      where: whereClause,
      limit,
      offset,
      orderBy: [desc(giftCards.createdAt)],
      with: {
        transactions: true
      }
    })

    const totalRes = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(giftCards)
      .where(whereClause)
    
    const total = totalRes[0]?.count || 0

    return apiPaginated(data, total, page, limit)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
