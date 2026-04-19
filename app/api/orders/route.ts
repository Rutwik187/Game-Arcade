import { db } from "@/lib/db";
import { 
  orders, 
  bookings, 
  payments, 
  activities, 
  gamePricing, 
  giftCards, 
  coupons 
} from "@/lib/db/app-schema";
import { apiSuccess, apiError } from "@/lib/api-response";
import { createOrderSchema } from "@/lib/validations/order";
import { generateBookingCode, generateOrderCode } from "@/lib/utils/booking";
import { generateQRCode } from "@/lib/utils/qr";
import { eq, and, inArray } from "drizzle-orm";
import { getSessionFromRequest } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  const session = await getSessionFromRequest(req as any);
  try {
    const body = await req.json();
    const result = createOrderSchema.safeParse(body);
    
    if (!result.success) {
      return apiError("Validation failed", 400, result.error.flatten());
    }

    const { items, customerName, customerEmail, customerPhone, giftCardCode, couponCode } = result.data;

    // 1. Bulk fetch activities and pricing options
    const activityIds = items.map(i => i.activityId);
    const pricingIds = items.map(i => i.pricingOptionId);

    const activitiesData = await db.query.activities.findMany({
      where: and(inArray(activities.id, activityIds), eq(activities.isActive, true))
    });

    const pricingData = await db.query.gamePricing.findMany({
      where: and(inArray(gamePricing.id, pricingIds), eq(gamePricing.isActive, true))
    });

    // Match items with their data and calculate subtotals
    let orderSubtotal = 0;
    const validatedItems = items.map(item => {
      const activity = activitiesData.find(a => a.id === item.activityId);
      const pkg = pricingData.find(p => p.id === item.pricingOptionId);
      
      if (!activity || !pkg) {
        throw new Error(`Activity or Pricing Option not found for item: ${item.activityId}`);
      }

      const unitPrice = Number(pkg.price);
      const isMultipliable = ["per_person", "per_laps", "per_minutes"].includes(pkg.pricingType);
      const itemSubtotal = isMultipliable 
        ? unitPrice * item.playerCount 
        : unitPrice;

      orderSubtotal += itemSubtotal;

      return {
        ...item,
        activity,
        pkg,
        unitPrice,
        itemSubtotal,
      };
    });

    // 2. Wrap everything in a transaction
    const finalOrder = await db.transaction(async (tx) => {
      let couponDiscount = 0;
      let giftCardDiscount = 0;

      // 2.1 Handle Coupon Validation
      if (couponCode) {
        const coupon = await tx.query.coupons.findFirst({
          where: and(eq(coupons.code, couponCode), eq(coupons.isActive, true))
        });

        if (coupon) {
          if (coupon.minOrderAmount && orderSubtotal < Number(coupon.minOrderAmount)) {
            throw new Error(`Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`);
          }

          if (coupon.discountType === "percentage") {
            couponDiscount = (orderSubtotal * Number(coupon.discountValue)) / 100;
            if (coupon.maxDiscount) couponDiscount = Math.min(couponDiscount, Number(coupon.maxDiscount));
          } else {
            couponDiscount = Number(coupon.discountValue);
          }
          
          // Increment coupon usage
          await tx.update(coupons)
            .set({ usedCount: (coupon.usedCount || 0) + 1 })
            .where(eq(coupons.id, coupon.id));
        }
      }

      const subtotalAfterCoupon = Math.max(0, orderSubtotal - couponDiscount);

      // 2.2 Handle Gift Card Validation
      if (giftCardCode) {
        const gc = await tx.query.giftCards.findFirst({
          where: and(eq(giftCards.code, giftCardCode), eq(giftCards.status, "active"))
        });
        if (gc) {
          giftCardDiscount = Math.min(Number(gc.remainingAmount), subtotalAfterCoupon);
          // Balance deduction happens in verify/webhook, not here (similar to existing booking flow)
        }
      }

      const finalTotal = Math.max(0, subtotalAfterCoupon - giftCardDiscount);

      // 2.3 Create Order
      const [newOrder] = await tx.insert(orders).values({
        orderCode: generateOrderCode(),
        userId: session?.user?.id,
        customerName,
        customerEmail,
        customerPhone,
        subtotal: orderSubtotal.toString(),
        couponCode,
        couponDiscount: couponDiscount.toString(),
        giftCardCode,
        giftCardDiscount: giftCardDiscount.toString(),
        totalAmount: finalTotal.toString(),
        status: "pending",
      }).returning();

      // 2.4 Create Bookings for each item
      const bookingPromises = validatedItems.map(async (vItem) => {
        const bCode = generateBookingCode();
        const qrData = JSON.stringify({ code: bCode, activityId: vItem.activityId, date: vItem.bookingDate });
        const qrCode = await generateQRCode(qrData); // Generate QR code string

        const [newBooking] = await tx.insert(bookings).values({
          bookingCode: bCode,
          qrData, // Store the raw data, UI can render it if needed or use the QRDisplay component
          orderId: newOrder.id,
          activityId: vItem.activityId,
          pricingOptionId: vItem.pricingOptionId,
          selectedOption: vItem.pkg.label,
          bookingDate: vItem.bookingDate,
          customerName,
          customerEmail,
          customerPhone,
          playerCount: vItem.playerCount,
          unitPrice: vItem.unitPrice.toString(),
          subtotal: vItem.itemSubtotal.toString(),
          discountAmount: "0", // We track discount at order level mostly, but could split it if needed. For now, order level is fine.
          totalAmount: vItem.itemSubtotal.toString(), // Individual totals before order-level discounts
          userId: session?.user?.id,
          status: "pending",
          paymentStatus: "pending",
        }).returning();

        return newBooking.id;
      });

      const bookingIds = await Promise.all(bookingPromises);

      // 2.5 Create Payment record
      await tx.insert(payments).values({
        orderId: newOrder.id,
        amount: finalTotal.toString(),
        status: "pending",
        isMocked: true,
      });

      return {
        orderId: newOrder.id,
        orderCode: newOrder.orderCode,
        totalAmount: finalTotal,
        paymentAmount: finalTotal,
        bookingIds,
      };
    });

    return apiSuccess(finalOrder);

  } catch (error: any) {
    console.error("Order Creation Error:", error);
    return apiError(error.message, 500);
  }
}
