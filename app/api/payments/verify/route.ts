import { db } from "@/lib/db"
import { payments, bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq } from "drizzle-orm"
import crypto from "crypto"
import { env } from "@/lib/env"

export async function POST(req: Request) {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json()

    if (!razorpaySignature) {
        return apiError("Signature is required", 400)
    }

    // 1. REAL signature verification
    const expected = crypto
        .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex")

    if (expected !== razorpaySignature) {
        return apiError("Invalid signature", 400)
    }

    // 2. Update payment and booking statuses atomically
    await db.transaction(async (tx) => {
      await tx.update(payments).set({
        status: "paid",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        updatedAt: new Date(),
      }).where(eq(payments.bookingId, bookingId))

      await tx.update(bookings).set({
        status: "confirmed",
        paymentStatus: "paid",
        updatedAt: new Date(),
      }).where(eq(bookings.id, bookingId))
    })

    return apiSuccess({ verified: true })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
