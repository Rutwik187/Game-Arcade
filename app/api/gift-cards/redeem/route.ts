import { db } from "@/lib/db"
import { giftCards, giftCardTransactions, bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and, gte } from "drizzle-orm"
import { getSessionFromRequest } from "@/lib/auth-helpers"

export async function POST(req: Request) {
  try {
    const { code, bookingId, amount } = await req.json()
    if (!code || !bookingId || !amount) return apiError("Missing required fields", 400)

    const session = await getSessionFromRequest(req as any)

    return await db.transaction(async (tx) => {
      // 1. Fetch and validate gift card
      const gc = await tx.query.giftCards.findFirst({
        where: and(
          eq(giftCards.code, code),
          eq(giftCards.status, "active"),
          gte(giftCards.expiresAt, new Date())
        )
      })

      if (!gc) return apiError("Invalid or expired gift card", 404)
      
      const currentBalance = Number(gc.remainingAmount)
      if (currentBalance < amount) return apiError("Insufficient balance", 400)

      // 2. Fetch booking
      const booking = await tx.query.bookings.findFirst({
        where: eq(bookings.id, bookingId)
      })

      if (!booking) return apiError("Booking not found", 404)

      // 3. Update gift card balance
      const newBalance = currentBalance - Number(amount)
      await tx.update(giftCards).set({
        remainingAmount: newBalance.toFixed(2),
        status: newBalance <= 0 ? "depleted" : "active",
      }).where(eq(giftCards.id, gc.id))

      // 4. Record transaction
      await tx.insert(giftCardTransactions).values({
        giftCardId: gc.id,
        bookingId: booking.id,
        type: "redemption",
        amount: amount.toString(),
        balanceBefore: currentBalance.toFixed(2),
        balanceAfter: newBalance.toFixed(2),
        description: `Applied to booking ${booking.bookingCode}`,
        performedBy: session?.user?.id || "system",
      })

      // 5. Update booking with discount (if not already handled)
      // This is a safety check/final confirmation. 
      // Usually the booking total is already calculated with the discount.
      
      return apiSuccess({ 
        success: true, 
        newBalance, 
        appliedAmount: amount 
      })
    })
  } catch (err: any) {
    console.error("Gift Card Redemption Error:", err)
    return apiError(err.message, 500)
  }
}
