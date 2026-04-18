import { db } from "@/lib/db"
import { giftCards, payments } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { purchaseGiftCardSchema } from "@/lib/validations/gift-card"
import { generateGiftCardCode } from "@/lib/utils/booking"
import { sendEmail } from "@/lib/email"
import { GiftCardDeliveryEmail } from "@/lib/email/templates"
import { addYears, format } from "date-fns"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const result = purchaseGiftCardSchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    const data = result.data
    const code = generateGiftCardCode()
    const expiresAt = addYears(new Date(), 1)

    const [gc] = await db.insert(giftCards).values({
      code,
      originalAmount: data.amount.toString(),
      remainingAmount: data.amount.toString(),
      purchasePrice: data.amount.toString(),
      bonusAmount: "0",
      purchasedByEmail: data.purchasedByEmail,
      purchasedByName: data.purchasedByName,
      recipientEmail: data.recipientEmail,
      recipientName: data.recipientName,
      personalMessage: data.personalMessage,
      status: "active" as any,
      expiresAt: expiresAt,
      paymentStatus: "paid",
    } as any).returning()

    // Send email
    sendEmail({
      to: data.recipientEmail || data.purchasedByEmail,
      subject: `High Octane Gift Card from ${data.purchasedByName}`,
      react: GiftCardDeliveryEmail({
        recipientName: data.recipientName || data.purchasedByName,
        senderName: data.purchasedByName,
        personalMessage: data.personalMessage || "",
        code: code,
        amount: `₹${data.amount}`,
        expiresAt: format(expiresAt, "PPP"),
        redeemUrl: "https://highoctane.in/book",
        recipientEmail: data.recipientEmail || data.purchasedByEmail || "",
        recipientPhone: data.recipientPhone || data.purchasedByPhone || "",
      })
    }).catch(console.error)

    return apiSuccess({ giftCard: gc, code })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
