import { db } from "@/lib/db"
import { bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and } from "drizzle-orm"
import { format } from "date-fns"

export async function POST(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const { bookingCode } = await req.json()
    if (!bookingCode) return apiError("bookingCode is required", 400)

    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.bookingCode, bookingCode),
      with: { activity: true, pricingOption: true }
    })

    if (!booking) return apiError("Booking not found", 404)

    const today = format(new Date(), "yyyy-MM-dd")
    const isToday = booking.bookingDate === today
    const isConfirmed = booking.status === "confirmed"

    let isValid = isConfirmed && isToday
    let reason = ""

    if (!isConfirmed) reason = booking.status === "used" ? "Already used" : booking.status === "cancelled" ? "Cancelled" : "Not confirmed"
    else if (!isToday) reason = "Wrong date"

    return apiSuccess({
      booking,
      isValid,
      reason: isValid ? undefined : reason
    })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
