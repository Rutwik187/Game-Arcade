import { z } from "zod"

export const pricingTypeSchema = z.enum(["per_person", "per_package", "per_laps", "per_minutes"])

export const createPricingOptionSchema = z.object({
  activityId:      z.string().uuid(),
  label:           z.string().min(1, "Label is required").max(100),
  pricingType:     pricingTypeSchema,
  price:           z.number().min(0, { message: "Price cannot be negative" }),
  quantity:        z.number().int({ message: "Quantity must be an integer" }).positive({ message: "Quantity must be greater than 0" }).nullable().optional(),
  durationMinutes: z.number().int({ message: "Duration must be an integer" }).positive({ message: "Duration must be greater than 0" }).nullable().optional(),
  description:     z.string().max(500).nullable().optional(),
  isActive:        z.boolean().default(true),
  isMostPopular:   z.boolean().default(false),
})

export const updatePricingOptionSchema = createPricingOptionSchema.partial().extend({
  id: z.string().uuid(),
})

export type CreatePricingOptionInput = z.infer<typeof createPricingOptionSchema>
export type UpdatePricingOptionInput = z.infer<typeof updatePricingOptionSchema>
