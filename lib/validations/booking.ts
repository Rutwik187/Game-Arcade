import { z } from "zod"

export const createBookingSchema = z.object({
  activityId:      z.string().uuid("Invalid activity"),
  pricingOptionId: z.string().uuid("Invalid pricing option"),
  bookingDate:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  playerCount:     z.number().int().min(1, "At least 1 player").max(30),
  customerName:    z.string().min(2, "Name too short").max(100),
  customerEmail:   z.string().email("Invalid email"),
  customerPhone:   z.string().regex(/^\+?[0-9]{10,13}$/, "Invalid phone number"),
  specialRequests: z.string().max(500).optional(),
  giftCardCode:    z.string().optional(),
  couponCode:      z.string().optional(),
  discountAmount:  z.number().optional(),
})

export const updateBookingStatusSchema = z.object({
  status:       z.enum(["confirmed", "used", "cancelled"]),
  cancelReason: z.string().max(500).optional(),
})

export type CreateBookingInput  = z.infer<typeof createBookingSchema>
export type UpdateBookingStatus = z.infer<typeof updateBookingStatusSchema>
