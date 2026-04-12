import { z } from "zod"

export const purchaseGiftCardSchema = z.object({
  amount:           z.number().min(100, "Min ₹100").max(50000, "Max ₹50,000"),
  purchasedByName:  z.string().min(2),
  purchasedByEmail: z.string().email(),
  recipientName:    z.string().optional().or(z.literal("")),
  recipientEmail:   z.string().email().or(z.literal("")).optional(),
  personalMessage:  z.string().max(200).optional().or(z.literal("")),
})

export type PurchaseGiftCardInput = z.infer<typeof purchaseGiftCardSchema>
