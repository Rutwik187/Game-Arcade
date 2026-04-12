import { db } from "@/lib/db"
import { giftCards, giftCardTransactions } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { getSessionFromRequest } from "@/lib/auth-helpers"
import { eq, or, desc, and } from "drizzle-orm"

export async function GET(req: Request) {
  try {
    const session = await getSessionFromRequest(req as any)
    if (!session) return apiError("Unauthorized", 401)

    const userEmail = session.user.email
    const userId = session.user.id

    const results = await db.query.giftCards.findMany({
      where: and(
        eq(giftCards.paymentStatus, "paid"),
        or(
          eq(giftCards.purchasedByUserId, userId),
          eq(giftCards.recipientEmail, userEmail)
        )
      ),
      with: {
        transactions: {
          orderBy: [desc(giftCardTransactions.createdAt)]
        }
      },
      orderBy: [desc(giftCards.createdAt)]
    })

    return apiSuccess(results)
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
