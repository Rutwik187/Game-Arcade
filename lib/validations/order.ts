import { z } from "zod";

export const createOrderSchema = z.object({
  items: z.array(z.object({
    activityId:      z.string().uuid("Invalid activity"),
    pricingOptionId: z.string().uuid("Invalid pricing option"),
    bookingDate:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
    playerCount:     z.number().int().min(1, "At least 1 player").max(30),
  })).min(1, "Cart cannot be empty").max(10, "Maximum 10 items per order"),
  
  customerName:    z.string().min(2, "Name too short").max(100),
  customerEmail:   z.string().email("Invalid email"),
  customerPhone:   z.string().regex(/^\+?[0-9]{10,13}$/, "Invalid phone number"),
  
  giftCardCode:    z.string().optional(),
  couponCode:      z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["pending", "paid", "failed"]),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
