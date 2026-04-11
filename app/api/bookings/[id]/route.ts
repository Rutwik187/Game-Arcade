import { db } from "@/lib/db"
import { bookings, activities, payments, gamePricing } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { getSessionFromRequest } from "@/lib/auth-helpers"
import { eq, and } from "drizzle-orm"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await getSessionFromRequest(req as any)
    if (!session) return apiError("Unauthorized", 401)

    const data = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      with: {
        activity: true,
        pricingOption: true,
        payment: true,
      },
    })

    if (!data) return apiError("Booking not found", 404)

    // Auth check: Admin/Staff can see any booking. Customers only their own.
    const isAdmin = ["admin", "staff"].includes(session.user.role ?? "")
    const isOwner = data.userId === session.user.id || data.customerEmail === session.user.email

    if (!isAdmin && !isOwner) return apiError("Forbidden", 403)

    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
