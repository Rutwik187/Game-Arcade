import { db } from "@/lib/db"
import { payments, bookings } from "@/lib/db/app-schema"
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

    if (event.event === "payment.captured") {
      console.log(`Payment captured for booking: ${bookingId}`)

      // Update payment record
      await db.update(payments).set({
        status: "paid",
        razorpayPaymentId: payload.id,
        updatedAt: new Date(),
      }).where(eq(payments.razorpayOrderId, payload.order_id))

      // Update booking to confirmed if payment is successful
      await db.update(bookings).set({
        paymentStatus: "paid",
        status: "confirmed", // Auto-confirm on payment
        updatedAt: new Date(),
      }).where(eq(bookings.id, bookingId))
    }

    return apiSuccess({ received: true })
  } catch (err: any) {
    console.error("Webhook Error:", err)
    return apiError(err.message, 500)
  }
}
