import { z } from "zod"

export const updatePricingSchema = z.object({
  updates: z.array(z.object({
    id:             z.string().uuid(),
    pricePerPerson: z.number().positive().max(10000),
  })).min(1).max(50),
})

export type UpdatePricingInput = z.infer<typeof updatePricingSchema>
