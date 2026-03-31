import { db } from "@/lib/db"
import { giftCards, coupons } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and, gte, sql } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { code, orderAmount } = await req.json()
    if (!code || !orderAmount) return apiError("code and orderAmount required", 400)

    const coupon = await db.query.coupons.findFirst({
      where: and(
        eq(coupons.code, code),
        eq(coupons.isActive, true),
        // gte(coupons.expiresAt, new Date()) // Add this after seed
      )
    })

    if (!coupon) return apiError("Invalid coupon code", 404)

    let discountAmount = 0
    if (coupon.discountType === "percentage") {
      discountAmount = (orderAmount * Number(coupon.discountValue)) / 100
      if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount))
    } else {
      discountAmount = Number(coupon.discountValue)
    }

    if (coupon.minOrderAmount && orderAmount < Number(coupon.minOrderAmount)) {
      return apiError(`Minimum order amount of ₹${coupon.minOrderAmount} required`, 400)
    }

    return apiSuccess({
      valid: true,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      finalAmount: Math.max(0, orderAmount - discountAmount),
    })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
