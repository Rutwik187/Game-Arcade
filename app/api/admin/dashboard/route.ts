import { db } from "@/lib/db"
import { bookings, activities, payments, gamePricing, giftCards } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, sql, desc, gte, lt, lte } from "drizzle-orm"
import { startOfDay, endOfDay, startOfWeek, startOfMonth, format, subDays } from "date-fns"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const todayStr = format(new Date(), "yyyy-MM-dd")
    const now = new Date()
    const todayStart = startOfDay(now)
    const todayEnd = endOfDay(now)
    const startOfCurrentWeek = format(startOfWeek(new Date()), "yyyy-MM-dd")
    const startOfCurrentMonth = format(startOfMonth(new Date()), "yyyy-MM-dd")

    // 1. Today's Stats (Bookings)
    const todayStats = await db
      .select({
        revenue: sql<number>`SUM(CASE WHEN ${bookings.paymentStatus} = 'paid' THEN ${bookings.totalAmount} ELSE 0 END)`.mapWith(Number),
        bookings: sql<number>`COUNT(*)`.mapWith(Number),
        pending: sql<number>`SUM(CASE WHEN ${bookings.status} = 'pending' THEN 1 ELSE 0 END)`.mapWith(Number),
      })
      .from(bookings)
      .where(eq(bookings.bookingDate, todayStr))

    // 1b. Today's Gift Card Stats
    const todayGiftCardStats = await db
      .select({
        revenue: sql<number>`SUM(${giftCards.purchasePrice})`.mapWith(Number),
        count: sql<number>`COUNT(*)`.mapWith(Number),
      })
      .from(giftCards)
      .where(and(
        eq(giftCards.paymentStatus, "paid"),
        gte(giftCards.createdAt, todayStart),
        lte(giftCards.createdAt, todayEnd)
      ))

    // 1c. Total Gift Card Stats (Historical)
    const totalGiftCardStats = await db
      .select({
        revenue: sql<number>`SUM(${giftCards.purchasePrice})`.mapWith(Number),
      })
      .from(giftCards)
      .where(eq(giftCards.paymentStatus, "paid"))

    // 2. Recent Bookings (Last 10)
    const recent = await db.query.bookings.findMany({
      with: {
        activity: { columns: { name: true } },
        pricingOption: true,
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
      today: {
        ...(todayStats[0] || { revenue: 0, bookings: 0, pending: 0 }),
        giftCardRevenue: todayGiftCardStats[0]?.revenue || 0,
        giftCardCount: todayGiftCardStats[0]?.count || 0,
      },
      total: {
        giftCardRevenue: totalGiftCardStats[0]?.revenue || 0,
      },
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
