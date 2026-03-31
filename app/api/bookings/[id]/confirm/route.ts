import { db } from "@/lib/db"
import { bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"
import { sendEmail } from "@/lib/email"
import { BookingConfirmedEmail } from "@/lib/email/templates"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { session, error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, id),
      with: { activity: true, timeSlot: true }
    })
    if (!booking) return apiError("Booking not found", 404)

    await db.update(bookings).set({
      status: "confirmed",
      confirmedBy: session!.user.id,
      confirmedAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(bookings.id, id))

    sendEmail({
      to: booking.customerEmail,
      subject: "Your booking is confirmed! 🏁",
      react: BookingConfirmedEmail({
        customerName: booking.customerName,
        bookingCode: booking.bookingCode,
        activityName: booking.activity.name,
        bookingDate: booking.bookingDate,
        timeSlot: `${booking.timeSlot.startTime} - ${booking.timeSlot.endTime}`,
      })
    }).catch(console.error)

    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
