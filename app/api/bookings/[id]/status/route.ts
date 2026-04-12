import { db } from "@/lib/db"
import { bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { updateBookingStatusSchema } from "@/lib/validations/booking"
import { sendEmail } from "@/lib/email"
import { BookingConfirmedEmail, BookingCancelledEmail } from "@/lib/email/templates"
import { eq } from "drizzle-orm"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { session, error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const body = await req.json()
    const result = updateBookingStatusSchema.safeParse(body)
    if (!result.success) return apiError("Invalid status", 400)

    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      with: { activity: true, pricingOption: true }
    })
    if (!booking) return apiError("Booking not found", 404)

    const updateData: any = { status: result.data.status, updatedAt: new Date() }

    if (result.data.status === "confirmed") {
      updateData.confirmedBy = session!.user.id
      updateData.confirmedAt = new Date()
      updateData.usedAt = null // Clear usedAt if reverting from Used
    } else if (result.data.status === "cancelled") {
      updateData.cancelledAt = new Date()
      updateData.cancelReason = result.data.cancelReason
    } else if (result.data.status === "used") {
      updateData.usedAt = new Date()
    }

    await db.update(bookings).set(updateData).where(eq(bookings.id, id))

    // Handle Emails
    if (result.data.status === "confirmed") {
      sendEmail({
        to: booking.customerEmail,
        subject: "Your booking is confirmed! 🏁",
        react: BookingConfirmedEmail({
          customerName: booking.customerName,
          bookingCode: booking.bookingCode,
          activityName: booking.activity.name,
          bookingDate: booking.bookingDate,
          selectedOption: booking.pricingOption?.label || "—",
        })
      }).catch(console.error)
    } else if (result.data.status === "cancelled") {
      sendEmail({
        to: booking.customerEmail,
        subject: "Booking Cancellation Notice",
        react: BookingCancelledEmail({
          customerName: booking.customerName,
          bookingCode: booking.bookingCode,
          activityName: booking.activity.name,
          cancelReason: result.data.cancelReason,
        })
      }).catch(console.error)
    }

    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
