import { db } from "@/lib/db"
import { payments, bookings, orders } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq } from "drizzle-orm"
import crypto from "crypto"
import { env } from "@/lib/env"

export async function POST(req: Request) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get("x-razorpay-signature")

    if (!signature) {
        return new Response("No signature provided", { status: 400 })
    }

    // 1. Verify Webhook Signature
    const expectedSignature = crypto
      .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex")

    if (expectedSignature !== signature) {
      console.error("Webhook Verification Failed")
      return new Response("Invalid signature", { status: 400 })
    }

    const event = JSON.parse(rawBody)
    const payload = event.payload.payment.entity
    const bookingId = payload.notes.bookingId
    const orderId = payload.notes.orderId

    if (event.event === "payment.captured") {
      console.log(`Payment captured for ${orderId ? `order: ${orderId}` : `booking: ${bookingId}`}`)

      if (orderId) {
        // Update payment record for order
        await db.update(payments).set({
          status: "paid",
          razorpayPaymentId: payload.id,
          updatedAt: new Date(),
        }).where(eq(payments.razorpayOrderId, payload.order_id))

        // Update Order status
        await db.update(orders).set({
          status: "paid",
          updatedAt: new Date(),
        }).where(eq(orders.id, orderId))

        // Update all bookings in order
        await db.update(bookings).set({
          paymentStatus: "paid",
          status: "confirmed",
          updatedAt: new Date(),
        }).where(eq(bookings.orderId, orderId))
      } else if (bookingId) {
        // Update payment record for individual booking
        await db.update(payments).set({
          status: "paid",
          razorpayPaymentId: payload.id,
          updatedAt: new Date(),
        }).where(eq(payments.razorpayOrderId, payload.order_id))

        // Update booking status
        await db.update(bookings).set({
          paymentStatus: "paid",
          status: "confirmed",
          updatedAt: new Date(),
        }).where(eq(bookings.id, bookingId))
      }
    }

    return apiSuccess({ received: true })
  } catch (err: any) {
    console.error("Webhook Error:", err)
    return apiError(err.message, 500)
  }
}
