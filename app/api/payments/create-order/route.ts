import { db } from "@/lib/db"
import { payments, bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { getSessionFromRequest } from "@/lib/auth-helpers"
import { razorpay } from "@/lib/payments/razorpay"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { bookingId } = await req.json()
    if (!bookingId) return apiError("bookingId required", 400)

    const session = await getSessionFromRequest(req as any)

    // 1. Fetch and verify booking
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, bookingId)
    })

    if (!booking) return apiError("Booking not found", 404)
    if (booking.status !== "pending") return apiError("Booking is no longer pending", 400)
    
    // Authorization check
    if (booking.userId && (!session || session.user.id !== booking.userId)) {
      return apiError("Unauthorized to pay for this booking", 401)
    }

    const amountInPaise = Math.round(Number(booking.totalAmount) * 100)

    // 2. Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: bookingId,
      notes: {
        bookingId: bookingId,
        customerEmail: booking.customerEmail
      }
    })

    // 3. Update existing payment record with Razorpay order ID
    await db.update(payments).set({
      razorpayOrderId: order.id,
      isMocked: false,
      updatedAt: new Date(),
    }).where(eq(payments.bookingId, booking.id))

    return apiSuccess({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    })
  } catch (err: any) {
    console.error("Razorpay Order Creation Error:", err)
    return apiError(err.message, 500)
  }
}
