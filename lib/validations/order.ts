import { z } from "zod";

const orderItemSchema = z.object({
  activityId: z.string().uuid("Invalid activity"),
  pricingOptionId: z.string().uuid("Invalid pricing option"),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  playerCount: z.number().int().min(1, "At least 1 player").max(30),
});

export const createOrderSchema = z
  .object({
    items: z.array(orderItemSchema).max(10, "Maximum 10 items per order").optional(),
    combo: z
      .object({
        comboId: z.string().uuid("Invalid combo"),
        bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
        playerCount: z.number().int().min(1, "At least 1 player").max(30),
      })
      .optional(),

    customerName: z.string().min(2, "Name too short").max(100),
    customerEmail: z.string().email("Invalid email"),
    customerPhone: z.string().regex(/^\+?[0-9]{10,13}$/, "Invalid phone number"),

    giftCardCode: z.string().optional(),
    couponCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const itemList = data.items ?? [];
    const hasItems = itemList.length > 0;
    const hasCombo = data.combo != null;
    if (hasItems && hasCombo) {
      ctx.addIssue({
        code: "custom",
        message: "Send either cart items or a combo checkout, not both",
        path: ["combo"],
      });
    }
    if (!hasItems && !hasCombo) {
      ctx.addIssue({
        code: "custom",
        message: "Cart cannot be empty: provide items or combo",
        path: ["items"],
      });
    }
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum(["pending", "paid", "failed"]),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
