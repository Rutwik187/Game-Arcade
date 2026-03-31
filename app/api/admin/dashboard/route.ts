import { db } from "@/lib/db"
import { bookings, activities, timeSlots, payments } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, sql, desc, gte, lt } from "drizzle-orm"
import { startOfDay, endOfDay, startOfWeek, startOfMonth, format, subDays } from "date-fns"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const today = format(new Date(), "yyyy-MM-dd")
    const startOfCurrentWeek = format(startOfWeek(new Date()), "yyyy-MM-dd")
    const startOfCurrentMonth = format(startOfMonth(new Date()), "yyyy-MM-dd")

    // 1. Today's Stats
    const todayStats = await db
      .select({
        revenue: sql<number>`SUM(CASE WHEN ${bookings.paymentStatus} = 'paid' THEN ${bookings.totalAmount} ELSE 0 END)`.mapWith(Number),
        bookings: sql<number>`COUNT(*)`.mapWith(Number),
        pending: sql<number>`SUM(CASE WHEN ${bookings.status} = 'pending' THEN 1 ELSE 0 END)`.mapWith(Number),
      })
      .from(bookings)
      .where(eq(bookings.bookingDate, today))

    // 2. Recent Bookings (Last 10)
    const recent = await db.query.bookings.findMany({
      with: {
        activity: { columns: { name: true } },
        timeSlot: { columns: { startTime: true, endTime: true } },
      },
      limit: 10,
      orderBy: [desc(bookings.createdAt)],
    })

    // 3. Activity Breakdown
    const breakdown = await db
      .select({
        activityId: activities.id,
        name: activities.name,
        bookings: sql<number>`COUNT(${bookings.id})`.mapWith(Number),
        revenue: sql<number>`SUM(CASE WHEN ${bookings.paymentStatus} = 'paid' THEN ${bookings.totalAmount} ELSE 0 END)`.mapWith(Number),
      })
      .from(activities)
      .leftJoin(bookings, eq(activities.id, bookings.activityId))
      .groupBy(activities.id, activities.name)

    // 4. Weekly Sparkline Data
    const sparkline = await db
      .select({
        date: bookings.bookingDate,
        revenue: sql<number>`SUM(${bookings.totalAmount})`.mapWith(Number),
      })
      .from(bookings)
      .where(and(gte(bookings.bookingDate, startOfCurrentWeek), eq(bookings.paymentStatus, "paid")))
      .groupBy(bookings.bookingDate)
      .orderBy(bookings.bookingDate)

    return apiSuccess({
      today: todayStats[0] || { revenue: 0, bookings: 0, pending: 0 },
      recentBookings: recent,
      activityBreakdown: breakdown,
      week: {
        revenueByDay: sparkline,
      }
    })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
