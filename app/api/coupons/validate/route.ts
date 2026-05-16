import { client } from "@/sanity/lib/client";
import { apiSuccess, apiError } from "@/lib/api-response";
import { defineQuery } from "next-sanity";

const COUPON_VALIDATE_QUERY = defineQuery(`
  *[_type == "coupon" && code == $code && isActive == true][0] {
    code,
    discountType,
    discountValue,
    maxDiscount,
    minOrderAmount,
    expiresAt
  }
`);

export async function POST(req: Request) {
  try {
    const { code, orderAmount } = await req.json();
    if (!code || !orderAmount) return apiError("code and orderAmount required", 400);

    const uppercaseCode = code.toUpperCase().trim();
    
    // Fetch coupon from Sanity (Source of Truth)
    const coupon = await client.withConfig({ useCdn: false }).fetch(COUPON_VALIDATE_QUERY, { code: uppercaseCode });

    if (!coupon) return apiError("Invalid coupon code", 404);

    // Check expiry
    if (coupon.expiresAt) {
      const expiryDate = new Date(coupon.expiresAt);
      if (expiryDate < new Date()) {
        return apiError("Coupon has expired", 400);
      }
    }

    // Check minimum order amount
    if (coupon.minOrderAmount && orderAmount < Number(coupon.minOrderAmount)) {
      return apiError(`Minimum order amount of ₹${coupon.minOrderAmount} required`, 400);
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = (orderAmount * Number(coupon.discountValue)) / 100;
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount));
      }
    } else {
      // Fixed amount — cannot exceed the order amount
      discountAmount = Math.min(Number(coupon.discountValue), orderAmount);
    }

    // Round to 2 decimal places
    discountAmount = Math.round(discountAmount * 100) / 100;

    return apiSuccess({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
      maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : null,
      minOrderAmount: coupon.minOrderAmount ? Number(coupon.minOrderAmount) : null,
      discountAmount,
      finalAmount: Math.max(0, orderAmount - discountAmount),
    });
  } catch (err: any) {
    console.error("Coupon validation error:", err);
    return apiError(err.message, 500);
  }
}
