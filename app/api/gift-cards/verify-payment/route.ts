import { db } from "@/lib/db"
import { giftCards, giftCardTransactions } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and } from "drizzle-orm"
import crypto from "crypto"
import { env } from "@/lib/env"
import { sendEmail } from "@/lib/email"
import { GiftCardDeliveryEmail } from "@/lib/email/templates"
import { format } from "date-fns"

export async function POST(req: Request) {
  try {
    const { giftCardId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json()

    if (!razorpaySignature) {
        return apiError("Signature is required", 400)
    }

    // 1. Signature verification
    const expected = crypto
        .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex")

    if (expected !== razorpaySignature) {
        return apiError("Invalid signature", 400)
    }

    // 2. Update gift card status AND create transaction record atomically
    const gc = await db.transaction(async (tx) => {
      const [updatedGc] = await tx.update(giftCards).set({
        paymentStatus: "paid",
        status: "active",
      }).where(eq(giftCards.id, giftCardId)).returning()

      if (!updatedGc) throw new Error("Gift card not found")

      // 2.1 Create initial transaction record
      await tx.insert(giftCardTransactions).values({
        giftCardId: updatedGc.id,
        type: "purchase",
        amount: updatedGc.originalAmount,
        balanceBefore: "0.00",
        balanceAfter: updatedGc.originalAmount,
        description: `Initial Purchase - ${updatedGc.code}`,
        performedBy: updatedGc.purchasedByUserId || "system",
      })

      return updatedGc
    })

    // 3. Send delivery email
    sendEmail({
      to: gc.recipientEmail,
      subject: `High Octane Gift Card from ${gc.purchasedByName}`,
      react: GiftCardDeliveryEmail({
        recipientName: gc.recipientName,
        senderName: gc.purchasedByName,
        personalMessage: gc.personalMessage || "",
        code: gc.code,
        amount: `₹${gc.originalAmount}`,
        expiresAt: format(gc.expiresAt, "PPP"),
        redeemUrl: `${env.NEXT_PUBLIC_APP_URL}/book`,
        recipientEmail: gc.recipientEmail,
        recipientPhone: gc.recipientPhone || gc.purchasedByPhone || "",
      })
    }).catch(e => console.error("Email delivery failed:", e))

    return apiSuccess({ verified: true, giftCard: gc })
  } catch (err: any) {
    console.error("Gift Card Verification Error:", err)
    return apiError(err.message, 500)
  }
}
