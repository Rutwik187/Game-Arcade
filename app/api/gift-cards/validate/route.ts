import { db } from "@/lib/db"
import { giftCards } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and, gte } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { code, amount } = await req.json()
    if (!code) return apiError("code required", 400)

    const gc = await db.query.giftCards.findFirst({
      where: and(
        eq(giftCards.code, code),
        eq(giftCards.status, "active"),
        gte(giftCards.expiresAt, new Date())
      )
    })

    if (!gc) return apiError("Invalid or expired gift card", 404)

    return apiSuccess({
      valid: true,
      remainingAmount: Number(gc.remainingAmount),
      recipientName: gc.recipientName,
      expiresAt: gc.expiresAt,
    })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
