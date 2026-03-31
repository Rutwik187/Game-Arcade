import { db } from "@/lib/db"
import { bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { getSessionFromRequest } from "@/lib/auth-helpers"
import { sendEmail } from "@/lib/email"
import { BookingCancelledEmail } from "@/lib/email/templates"
import { eq, and } from "drizzle-orm"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getSessionFromRequest(req as any)
  if (!session?.user) return apiError("Authentication required", 401)

  try {
    const booking = await db.query.bookings.findFirst({
      where: and(eq(bookings.id, id), eq(bookings.userId, session.user.id)),
      with: { activity: true },
    })

    if (!booking) return apiError("Booking not found", 404)

    if (!["pending", "confirmed", "paid"].includes(booking.status)) {
      return apiError("This booking cannot be cancelled", 400)
    }

    await db
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        cancelReason: "Cancelled by customer",
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))

    // Send cancellation email
    sendEmail({
      to: booking.customerEmail,
      subject: "Booking Cancellation Confirmation",
      react: BookingCancelledEmail({
        customerName: booking.customerName,
        bookingCode: booking.bookingCode,
        activityName: booking.activity.name,
        cancelReason: "Cancelled by customer",
      }),
    }).catch(console.error)

    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
