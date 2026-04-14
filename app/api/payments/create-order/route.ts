import { db } from "@/lib/db"
import { payments, bookings, orders } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { getSessionFromRequest } from "@/lib/auth-helpers"
import { razorpay } from "@/lib/payments/razorpay"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { bookingId, orderId } = await req.json()
    if (!bookingId && !orderId) return apiError("bookingId or orderId required", 400)

    const session = await getSessionFromRequest(req as any)

    let amountInPaise = 0
    let receipt = ""
    let customerEmail = ""
    let notes = {}

    if (orderId) {
      // 1a. Fetch and verify order
      const orderData = await db.query.orders.findFirst({
        where: eq(orders.id, orderId)
      })

      if (!orderData) return apiError("Order not found", 404)
      if (orderData.status !== "pending") return apiError("Order is no longer pending", 400)

      // Authorization check
      if (orderData.userId && (!session || session.user.id !== orderData.userId)) {
        return apiError("Unauthorized to pay for this order", 401)
      }

      amountInPaise = Math.round(Number(orderData.totalAmount) * 100)
      receipt = orderId
      customerEmail = orderData.customerEmail
      notes = { orderId, customerEmail }
    } else {
      // 1b. Fetch and verify booking (Backward compatibility)
      const booking = await db.query.bookings.findFirst({
        where: eq(bookings.id, bookingId!)
      })

      if (!booking) return apiError("Booking not found", 404)
      if (booking.status !== "pending") return apiError("Booking is no longer pending", 400)
      
      // Authorization check
      if (booking.userId && (!session || session.user.id !== booking.userId)) {
        return apiError("Unauthorized to pay for this booking", 401)
      }

      amountInPaise = Math.round(Number(booking.totalAmount) * 100)
      receipt = bookingId!
      customerEmail = booking.customerEmail
      notes = { bookingId, customerEmail }
    }

    // 2. Create Razorpay order
    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: receipt,
      notes: notes
    })

    // 3. Update existing payment record with Razorpay order ID
    if (orderId) {
      await db.update(payments).set({
        razorpayOrderId: rzpOrder.id,
        isMocked: false,
        updatedAt: new Date(),
      }).where(eq(payments.orderId, orderId))
    } else {
      await db.update(payments).set({
        razorpayOrderId: rzpOrder.id,
        isMocked: false,
        updatedAt: new Date(),
      }).where(eq(payments.bookingId, bookingId!))
    }

    return apiSuccess({
      id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      receipt: rzpOrder.receipt,
    })
  } catch (err: any) {
    console.error("Razorpay Order Creation Error:", err)
    return apiError(err.message, 500)
  }
}
