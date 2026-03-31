import { db } from "@/lib/db"
import { bookings, activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, sql, gte, lte } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const type = searchParams.get("type") || "daily"
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  try {
    let whereClause = eq(bookings.paymentStatus, "paid")
    if (from && to) {
      whereClause = and(whereClause, gte(bookings.bookingDate, from), lte(bookings.bookingDate, to)) as any
    }

    let data
    if (type === "daily") {
      data = await db
        .select({
          date: bookings.bookingDate,
          bookings: sql<number>`COUNT(*)`.mapWith(Number),
          revenue: sql<number>`SUM(${bookings.totalAmount})`.mapWith(Number),
          players: sql<number>`SUM(${bookings.playerCount})`.mapWith(Number),
        })
        .from(bookings)
        .where(whereClause)
        .groupBy(bookings.bookingDate)
        .orderBy(bookings.bookingDate)
    } else if (type === "activity") {
      data = await db
        .select({
          activity: activities.name,
          bookings: sql<number>`COUNT(*)`.mapWith(Number),
          revenue: sql<number>`SUM(${bookings.totalAmount})`.mapWith(Number),
          avgPlayers: sql<number>`AVG(${bookings.playerCount})`.mapWith(Number),
        })
        .from(bookings)
        .innerJoin(activities, eq(bookings.activityId, activities.id))
        .where(whereClause)
        .groupBy(activities.id, activities.name)
    }

    return apiSuccess(data)
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
