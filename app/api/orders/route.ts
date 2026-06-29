import { db } from "@/lib/db";
import {
  orders,
  bookings,
  payments,
  activities,
  gamePricing,
  giftCards,
  coupons,
  combos,
  dailyOffers,
} from "@/lib/db/app-schema";
import { apiSuccess, apiError } from "@/lib/api-response";
import { createOrderSchema } from "@/lib/validations/order";
import { generateBookingCode, generateOrderCode } from "@/lib/utils/booking";
import { generateQRCode } from "@/lib/utils/qr";
import { eq, and, inArray, gt, isNull, or } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth-helpers";
import { parseBundleSpec } from "@/lib/combo-spec";
import { allocateProportionalCents, catalogLineWeightPerPerson } from "@/lib/combo-server";
import { comboHasGiftCardRestrictedActivity, GIFT_CARD_RESTRICTIONS } from "@/lib/constants/gift-cards";

type ValidatedCartLine = {
  activityId: string;
  pricingOptionId: string;
  bookingDate: string;
  playerCount: number;
  activity: (typeof activities.$inferSelect);
  pkg: (typeof gamePricing.$inferSelect);
  unitPrice: number;
  itemSubtotal: number;
  comboId: string | null;
  selectedOptionLabel: string;
};

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  try {
    const body = await req.json();
    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return apiError("Validation failed", 400, result.error.flatten());
    }

    const {
      items: rawItems,
      combos: comboPayloads,
      customerName,
      customerEmail,
      customerPhone,
      giftCardCode,
      couponCode,
    } = result.data;
    const items = rawItems ?? [];
    const combosToProcess = comboPayloads ?? [];

    const validatedLines: ValidatedCartLine[] = [];
    let orderSubtotal = 0;

    // 1. Process Individual Items
    const activityIds = items.map((i) => i.activityId);
    const pricingIds = items.map((i) => i.pricingOptionId);

    const [activitiesData, pricingData] = await Promise.all([
      activityIds.length > 0
        ? db.query.activities.findMany({
            where: and(inArray(activities.id, activityIds), eq(activities.isActive, true)),
          })
        : Promise.resolve([]),
      pricingIds.length > 0
        ? db.query.gamePricing.findMany({
            where: and(inArray(gamePricing.id, pricingIds), eq(gamePricing.isActive, true)),
          })
        : Promise.resolve([]),
    ]);

    for (const item of items) {
      const activity = activitiesData.find((a) => a.id === item.activityId);
      const pkg = pricingData.find((p) => p.id === item.pricingOptionId);

      if (!activity || !pkg) {
        throw new Error(`Activity or Pricing Option not found for item: ${item.activityId}`);
      }

      const unitPrice = Number(pkg.price);
      const isMultipliable = ["per_person", "per_laps", "per_minutes", "per_package"].includes(pkg.pricingType);
      const itemSubtotal = isMultipliable ? unitPrice * item.playerCount : unitPrice;

      orderSubtotal += itemSubtotal;

      validatedLines.push({
        activityId: item.activityId,
        pricingOptionId: item.pricingOptionId,
        bookingDate: item.bookingDate,
        playerCount: item.playerCount,
        activity,
        pkg,
        unitPrice,
        itemSubtotal,
        comboId: null,
        selectedOptionLabel: pkg.label,
      });
    }

    // 2. Process Combos & Daily Offers
    for (const comboPayload of combosToProcess) {
      const now = new Date();
      
      // Try fetching as a standard combo first
      let comboRow = await db.query.combos.findFirst({
        where: and(
          eq(combos.id, comboPayload.comboId),
          eq(combos.isActive, true),
          or(isNull(combos.validUntil), gt(combos.validUntil, now))
        ),
      });

      let isDailyOffer = false;
      if (!comboRow) {
        // Try fetching as a daily offer active for today
        const todayStr = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // "YYYY-MM-DD"
        const dailyOfferRow = await db.query.dailyOffers.findFirst({
          where: and(
            eq(dailyOffers.id, comboPayload.comboId),
            eq(dailyOffers.isActive, true),
            or(isNull(dailyOffers.validUntil), gt(dailyOffers.validUntil, now)),
            or(isNull(dailyOffers.offerDate), eq(dailyOffers.offerDate, todayStr))
          ),
        });

        if (dailyOfferRow) {
          comboRow = dailyOfferRow as any;
          isDailyOffer = true;
        }
      }

      if (!comboRow) {
        throw new Error(`Combo or Daily Offer ${comboPayload.comboId} not found or not available`);
      }

      const bundleLines = parseBundleSpec(comboRow.bundleSpec);
      if (!bundleLines.length) {
        throw new Error(`${isDailyOffer ? "Daily offer" : "Combo"} bundle ${comboRow.name} is not configured`);
      }

      const comboPricingIds = bundleLines.map((l) => l.pricingOptionId);
      const slugSet = [...new Set(bundleLines.map((l) => l.activitySlug))];

      const [comboPricingData, comboActivitiesData] = await Promise.all([
        db.query.gamePricing.findMany({
          where: inArray(gamePricing.id, comboPricingIds),
        }),
        db.query.activities.findMany({
          where: and(inArray(activities.slug, slugSet), eq(activities.isActive, true)),
        }),
      ]);

      const actIds = comboActivitiesData.map((a) => a.id);
      const activePriceRows = actIds.length > 0
        ? await db.query.gamePricing.findMany({
            where: and(inArray(gamePricing.activityId, actIds), eq(gamePricing.isActive, true)),
          })
        : [];

      const bySlug = new Map(comboActivitiesData.map((a) => [a.slug, a]));
      const byPriceId = new Map(comboPricingData.map((p) => [p.id, p]));
      const activeFallbackByActId = new Map<string, typeof gamePricing.$inferSelect>();
      for (const p of activePriceRows) {
        if (!activeFallbackByActId.has(p.activityId)) {
          activeFallbackByActId.set(p.activityId, p);
        }
      }

      const resolved: Array<{
        activity: typeof activities.$inferSelect;
        pkg: typeof gamePricing.$inferSelect;
      }> = [];
      for (const line of bundleLines) {
        const act = bySlug.get(line.activitySlug);
        if (!act) {
          throw new Error(`${isDailyOffer ? "Daily offer" : "Combo"} references invalid activity: ${line.activitySlug}`);
        }
        
        let pkg = byPriceId.get(line.pricingOptionId);
        if (!pkg || pkg.activityId !== act.id) {
          pkg = activeFallbackByActId.get(act.id);
        }
        
        if (!pkg) {
          throw new Error(`${isDailyOffer ? "Daily offer" : "Combo"} references invalid pricing and no active fallback found for ${act.name}`);
        }
        resolved.push({ activity: act, pkg });
      }

      const activityTypes = resolved.map((r) => r.activity.type);
      if (giftCardCode && comboHasGiftCardRestrictedActivity(activityTypes)) {
        throw new Error(GIFT_CARD_RESTRICTIONS.disclaimer);
      }

      const playerCount = comboPayload.playerCount;
      const bookingDate = comboPayload.bookingDate;
      const comboSubtotal = Number(comboRow.discountedPrice) * playerCount;
      orderSubtotal += comboSubtotal;

      const weights = resolved.map(
        (r) => catalogLineWeightPerPerson(r.pkg.pricingType, Number(r.pkg.price)) * playerCount
      );
      const totalCents = Math.round(comboSubtotal * 100);
      const centsParts = allocateProportionalCents(totalCents, weights);

      resolved.forEach((r, i) => {
        const itemSubtotal = centsParts[i]! / 100;
        const unitPrice = playerCount > 0 ? itemSubtotal / playerCount : itemSubtotal;
        validatedLines.push({
          activityId: r.activity.id,
          pricingOptionId: r.pkg.id,
          bookingDate,
          playerCount,
          activity: r.activity,
          pkg: r.pkg,
          unitPrice,
          itemSubtotal,
          comboId: isDailyOffer ? null : comboRow.id,
          selectedOptionLabel: `${r.pkg.label} (${isDailyOffer ? "Daily Offer" : "Combo"})`,
        });
      });
    }

    let couponDiscount = 0;
    if (couponCode) {
      const { client } = await import("@/sanity/lib/client");
      const { defineQuery } = await import("next-sanity");
      
      const COUPON_VALIDATE_QUERY = defineQuery(`
        *[_type == "coupon" && code == $code && isActive == true][0] {
          discountType,
          discountValue,
          maxDiscount,
          minOrderAmount,
          expiresAt
        }
      `);
      
      const coupon = await client.withConfig({ useCdn: false }).fetch(COUPON_VALIDATE_QUERY, { code: couponCode.toUpperCase().trim() });
      if (coupon) {
        if (!coupon.expiresAt || new Date(coupon.expiresAt) > new Date()) {
          if (!coupon.minOrderAmount || orderSubtotal >= Number(coupon.minOrderAmount)) {
            if (coupon.discountType === "percentage") {
              couponDiscount = (orderSubtotal * Number(coupon.discountValue)) / 100;
              if (coupon.maxDiscount) couponDiscount = Math.min(couponDiscount, Number(coupon.maxDiscount));
            } else {
              couponDiscount = Math.min(Number(coupon.discountValue), orderSubtotal);
            }
            couponDiscount = Math.round(couponDiscount * 100) / 100;
          }
        }
      }
    }

    const finalOrder = await finalizeOrderTransaction({
      sessionUserId: session?.user?.id,
      customerName,
      customerEmail,
      customerPhone,
      giftCardCode,
      couponCode,
      couponDiscount,
      orderSubtotal,
      validatedLines,
    });

    return apiSuccess(finalOrder);
  } catch (error: unknown) {
    console.error("Order Creation Error:", error);
    const message = error instanceof Error ? error.message : "Order failed";
    return apiError(message, 500);
  }
}

async function finalizeOrderTransaction(args: {
  sessionUserId: string | undefined;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  giftCardCode: string | undefined;
  couponCode: string | undefined;
  couponDiscount: number;
  orderSubtotal: number;
  validatedLines: ValidatedCartLine[];
}) {
  const {
    sessionUserId,
    customerName,
    customerEmail,
    customerPhone,
    giftCardCode,
    couponCode,
    couponDiscount,
    orderSubtotal,
    validatedLines,
  } = args;

  return db.transaction(async (tx) => {
    let giftCardDiscount = 0;

    const subtotalAfterCoupon = Math.max(0, orderSubtotal - couponDiscount);

    if (giftCardCode) {
      const gc = await tx.query.giftCards.findFirst({
        where: and(eq(giftCards.code, giftCardCode), eq(giftCards.status, "active")),
      });
      if (gc) {
        giftCardDiscount = Math.min(Number(gc.remainingAmount), subtotalAfterCoupon);
      }
    }

    const finalTotal = Math.max(0, subtotalAfterCoupon - giftCardDiscount);

    const [newOrder] = await tx
      .insert(orders)
      .values({
        orderCode: generateOrderCode(),
        userId: sessionUserId,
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
      })
      .returning();

    const bookingPromises = validatedLines.map(async (vItem) => {
      const bCode = generateBookingCode();
      const qrData = JSON.stringify({ code: bCode, activityId: vItem.activityId, date: vItem.bookingDate });
      await generateQRCode(qrData);

      const [newBooking] = await tx
        .insert(bookings)
        .values({
          bookingCode: bCode,
          qrData,
          orderId: newOrder.id,
          activityId: vItem.activityId,
          pricingOptionId: vItem.pricingOptionId,
          comboId: vItem.comboId,
          selectedOption: vItem.selectedOptionLabel,
          bookingDate: vItem.bookingDate,
          customerName,
          customerEmail,
          customerPhone,
          playerCount: vItem.playerCount,
          unitPrice: vItem.unitPrice.toFixed(2),
          subtotal: vItem.itemSubtotal.toFixed(2),
          discountAmount: "0",
          totalAmount: vItem.itemSubtotal.toFixed(2),
          userId: sessionUserId,
          status: "pending",
          paymentStatus: "pending",
        })
        .returning();

      return newBooking.id;
    });

    const bookingIds = await Promise.all(bookingPromises);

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
}
