import { db } from "@/lib/db"
import { bookings, activities, gamePricing, orders } from "@/lib/db/app-schema"
import { apiPaginated, apiError, apiSuccess } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, ilike, or, sql, desc } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const status = searchParams.get("status")
  const paymentStatus = searchParams.get("paymentStatus")
  const date = searchParams.get("date")
  const activityId = searchParams.get("activityId")
  const search = searchParams.get("search")
  const isExport = searchParams.get("export") === "true"

  const offset = (page - 1) * limit

  try {
    const filters = []
    if (status) filters.push(eq(bookings.status, status as any))
    if (paymentStatus) filters.push(eq(bookings.paymentStatus, paymentStatus as any))
    if (date) filters.push(eq(bookings.bookingDate, date))
    if (activityId) filters.push(eq(bookings.activityId, activityId))
    if (search) {
      filters.push(
        or(
          ilike(bookings.customerName, `%${search}%`),
          ilike(bookings.customerEmail, `%${search}%`),
          ilike(bookings.customerPhone, `%${search}%`),
          ilike(bookings.bookingCode, `%${search}%`)
        )
      )
    }

    const whereClause = filters.length > 0 ? and(...filters) : undefined

    const data = await db.query.bookings.findMany({
      where: whereClause,
      with: {
        activity: { columns: { name: true } },
        pricingOption: true,
        // Include order to get coupon code and discount at order level
        order: {
          columns: {
            couponCode: true,
            couponDiscount: true,
          },
        },
      },
      ...(isExport ? {} : { limit, offset }),
      orderBy: [desc(bookings.createdAt)],
    })

    if (isExport) {
      return apiSuccess(data)
    }

    const totalRes = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(bookings)
      .where(whereClause)
    
    const total = totalRes[0]?.count || 0

    return apiPaginated(data, total, page, limit)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
