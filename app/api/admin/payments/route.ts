import { db } from "@/lib/db"
import { payments, bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, desc, sql } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const offset = (page - 1) * limit

  try {
    const filters = []
    if (status) filters.push(eq(payments.status, status as any))
    const whereClause = filters.length > 0 ? and(...filters) : undefined

    const data = await db.query.payments.findMany({
      where: whereClause,
      limit,
      offset,
      orderBy: [desc(payments.createdAt)],
    })

    // Enrich with booking info (bookingId may be null for order-level payments)
    const enriched = await Promise.all(
      data.map(async (p) => {
        if (!p.bookingId) return { ...p, booking: null };
        const booking = await db.query.bookings.findFirst({
          where: eq(bookings.id, p.bookingId),
          columns: {
            bookingCode: true,
            customerName: true,
            customerEmail: true,
            totalAmount: true,
          },
        })
        return { ...p, booking }
      })
    )

    const totalRes = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(payments)
      .where(whereClause)

    return apiSuccess({ data: enriched, total: totalRes[0]?.count || 0 })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
