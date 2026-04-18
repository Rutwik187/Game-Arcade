import { db } from "@/lib/db"
import { giftCards, giftCardBonusConfigs } from "@/lib/db/app-schema"
import { eq } from "drizzle-orm"
import { apiSuccess, apiError } from "@/lib/api-response"
import { purchaseGiftCardSchema } from "@/lib/validations/gift-card"
import { generateGiftCardCode } from "@/lib/utils/booking"
import { razorpay } from "@/lib/payments/razorpay"
import { addYears } from "date-fns"
import { getSessionFromRequest } from "@/lib/auth-helpers"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const result = purchaseGiftCardSchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    const data = result.data
    const session = await getSessionFromRequest(req as any)
    const code = generateGiftCardCode()
    const expiresAt = addYears(new Date(), 1)

    const recipientEmail = data.recipientEmail || data.purchasedByEmail
    const recipientName = data.recipientName || data.purchasedByName
    const recipientPhone = data.recipientPhone || data.purchasedByPhone

    // 1. Fetch bonus config if exists
    const bonusConfig = await db.query.giftCardBonusConfigs.findFirst({
        where: eq(giftCardBonusConfigs.payAmount, data.amount.toString()),
    })

    const bonusAmount = bonusConfig ? Number(bonusConfig.bonusAmount) : 0
    const totalBalance = Number(data.amount) + bonusAmount

    // 2. Create Razorpay order
    const amountInPaise = Math.round(data.amount * 100)
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: code,
      notes: {
        recipientEmail,
        recipientName,
        recipientPhone,
        purchasedByEmail: data.purchasedByEmail,
        purchasedByPhone: data.purchasedByPhone,
        totalBalance: totalBalance.toString(),
      }
    })

    // 3. Create pending gift card record
    const [gc] = await db.insert(giftCards).values({
      code,
      purchaseOrderId: order.id,
      originalAmount: totalBalance.toString(),
      remainingAmount: totalBalance.toString(),
      purchasePrice: data.amount.toString(),
      bonusAmount: bonusAmount.toString(),
      purchasedByUserId: session?.user?.id || null,
      purchasedByEmail: data.purchasedByEmail,
      purchasedByName: data.purchasedByName,
      purchasedByPhone: data.purchasedByPhone,
      recipientEmail,
      recipientName,
      recipientPhone,
      personalMessage: data.personalMessage,
      status: "active", 
      expiresAt: expiresAt,
      paymentStatus: "pending",
    }).returning()

    return apiSuccess({ 
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      giftCard: gc 
    })
  } catch (err: any) {
    console.error("Gift Card Purchase Error:", err)
    return apiError(err.message, 500)
  }
}
