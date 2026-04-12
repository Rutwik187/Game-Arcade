import { db } from "@/lib/db"
import { payments, bookings, giftCards, giftCardTransactions } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and } from "drizzle-orm"
import crypto from "crypto"
import { env } from "@/lib/env"

export async function POST(req: Request) {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature, isFullGiftCard } = await req.json()

    // 1. Signature verification (if not full gift card)
    if (!isFullGiftCard) {
      if (!razorpaySignature) {
          return apiError("Signature is required", 400)
      }

      const expected = crypto
          .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest("hex")

      if (expected !== razorpaySignature) {
          return apiError("Invalid signature", 400)
      }
    }

    // 2. Update status and handle Gift Card finalization
    await db.transaction(async (tx) => {
      // 2.1 Fetch booking to check for gift card
      const booking = await tx.query.bookings.findFirst({
        where: eq(bookings.id, bookingId),
        with: { activity: true }
      })

      if (!booking) throw new Error("Booking not found")

      // Idempotency check: If already paid/confirmed, just return success
      if (booking.status === "confirmed" || booking.status === "used" || booking.paymentStatus === "paid") {
        return; // Success, already processed
      }

      // Security check: if isFullGiftCard is requested, ensure the booking actually has 0 total amount
      if (isFullGiftCard && Number(booking.totalAmount) > 0.01) {
        throw new Error("Cannot bypass payment: booking has a remaining balance.")
      }

      // 2.2 If gift card was used, perform actual deduction now
      if (booking.giftCardCode && Number(booking.discountAmount) > 0) {
        const gc = await tx.query.giftCards.findFirst({
          where: and(eq(giftCards.code, booking.giftCardCode), eq(giftCards.status, "active"))
        })

        if (gc) {
          const currentBalance = Number(gc.remainingAmount)
          const discountApplied = Number(booking.discountAmount)
          const newBalance = Math.max(0, currentBalance - discountApplied)

          // Deduct balance
          await tx.update(giftCards).set({
            remainingAmount: newBalance.toFixed(2),
            status: newBalance <= 0 ? "depleted" : "active",
          }).where(eq(giftCards.id, gc.id))

          // Record transaction
          await tx.insert(giftCardTransactions).values({
            giftCardId: gc.id,
            bookingId: booking.id,
            type: "redemption",
            amount: discountApplied.toString(),
            balanceBefore: currentBalance.toFixed(2),
            balanceAfter: newBalance.toFixed(2),
            description: `Applied to booking ${booking.bookingCode}`,
            performedBy: booking.userId || "system",
          })
        }
      }

      // 2.3 Update payment and booking statuses
      await tx.update(payments).set({
        status: "paid",
        razorpayOrderId: razorpayOrderId || "GIFT_CARD",
        razorpayPaymentId: razorpayPaymentId || "GIFT_CARD",
        razorpaySignature: razorpaySignature || "GIFT_CARD",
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
