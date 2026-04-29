import { db } from "@/lib/db"
import { payments, bookings, orders, giftCards, giftCardTransactions, activities, gamePricing } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and } from "drizzle-orm"
import crypto from "crypto"
import { env } from "@/lib/env"
import { after } from "next/server"
import { sendEmail } from "@/lib/email"
import { OrderConfirmationEmail, AdminNewOrderEmail } from "@/lib/email/templates"
import { generateQRCode } from "@/lib/utils/qr"

const ADMIN_EMAIL = "info@highoctane.in"

export async function POST(req: Request) {
  try {
    const { bookingId, orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, isFullGiftCard } = await req.json()

    if (!bookingId && !orderId) return apiError("bookingId or orderId required", 400)

    // 1. Signature verification (if not full gift card)
    if (!isFullGiftCard) {
      if (!razorpaySignature) {
          return apiError("Signature is required", 400)
      }

      const expected = crypto
          .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest("hex")

      if (expected !== razorpaySignature) {
          return apiError("Invalid signature", 400)
      }
    }

    // 2. Update status and handle Gift Card finalization
    await db.transaction(async (tx) => {
      if (orderId) {
        // Handle ORDER based verification
        const orderData = await tx.query.orders.findFirst({
          where: eq(orders.id, orderId),
          with: { bookings: true }
        })

        if (!orderData) throw new Error("Order not found")
        if (orderData.status === "paid") return; // Idempotency

        // Security check
        if (isFullGiftCard && Number(orderData.totalAmount) > 0.01) {
          throw new Error("Cannot bypass payment: order has a remaining balance.")
        }

        // Handle Gift Card deduction for the order
        if (orderData.giftCardCode && Number(orderData.giftCardDiscount) > 0) {
          const gc = await tx.query.giftCards.findFirst({
            where: and(eq(giftCards.code, orderData.giftCardCode), eq(giftCards.status, "active"))
          })

          if (gc) {
            const currentBalance = Number(gc.remainingAmount)
            const discountApplied = Number(orderData.giftCardDiscount)
            const newBalance = Math.max(0, currentBalance - discountApplied)

            await tx.update(giftCards).set({
              remainingAmount: newBalance.toFixed(2),
              status: newBalance <= 0 ? "depleted" : "active",
            }).where(eq(giftCards.id, gc.id))

            await tx.insert(giftCardTransactions).values({
              giftCardId: gc.id,
              type: "redemption",
              amount: discountApplied.toString(),
              balanceBefore: currentBalance.toFixed(2),
              balanceAfter: newBalance.toFixed(2),
              description: `Applied to order ${orderData.orderCode}`,
              performedBy: orderData.userId || "system",
            })
          }
        }

        // Update Order and Payment
        await tx.update(orders).set({
          status: "paid",
          updatedAt: new Date(),
        }).where(eq(orders.id, orderId))

        await tx.update(payments).set({
          status: "paid",
          razorpayOrderId: razorpayOrderId || "GIFT_CARD",
          razorpayPaymentId: razorpayPaymentId || "GIFT_CARD",
          razorpaySignature: razorpaySignature || "GIFT_CARD",
          updatedAt: new Date(),
        }).where(eq(payments.orderId, orderId))

        // Confirm all bookings in the order
        await tx.update(bookings).set({
          status: "confirmed",
          paymentStatus: "paid",
          updatedAt: new Date(),
        }).where(eq(bookings.orderId, orderId))

      } else {
        // Handle single BOOKING based verification (Backward compatibility)
        const booking = await tx.query.bookings.findFirst({
          where: eq(bookings.id, bookingId!),
        })

        if (!booking) throw new Error("Booking not found")
        if (booking.status === "confirmed" || booking.paymentStatus === "paid") return;

        if (isFullGiftCard && Number(booking.totalAmount) > 0.01) {
          throw new Error("Cannot bypass payment: booking has a remaining balance.")
        }

        if (booking.giftCardCode && Number(booking.discountAmount) > 0) {
          const gc = await tx.query.giftCards.findFirst({
            where: and(eq(giftCards.code, booking.giftCardCode), eq(giftCards.status, "active"))
          })

          if (gc) {
            const currentBalance = Number(gc.remainingAmount)
            const discountApplied = Number(booking.discountAmount)
            const newBalance = Math.max(0, currentBalance - discountApplied)

            await tx.update(giftCards).set({
              remainingAmount: newBalance.toFixed(2),
              status: newBalance <= 0 ? "depleted" : "active",
            }).where(eq(giftCards.id, gc.id))

            await tx.insert(giftCardTransactions).values({
              giftCardId: gc.id,
              bookingId: booking.id,
              type: "redemption",
              amount: discountApplied.toString(),
              balanceBefore: currentBalance.toFixed(2),
              balanceAfter: newBalance.toFixed(2),
              description: `Applied to booking ${booking.bookingCode}`,
              performedBy: booking.userId || "system",
            })
          }
        }

        await tx.update(payments).set({
          status: "paid",
          razorpayOrderId: razorpayOrderId || "GIFT_CARD",
          razorpayPaymentId: razorpayPaymentId || "GIFT_CARD",
          razorpaySignature: razorpaySignature || "GIFT_CARD",
          updatedAt: new Date(),
        }).where(eq(payments.bookingId, bookingId!))

        await tx.update(bookings).set({
          status: "confirmed",
          paymentStatus: "paid",
          updatedAt: new Date(),
        }).where(eq(bookings.id, bookingId!))
      }
    })

    // 3. Fire-and-forget order confirmation emails using after()
    //    This runs AFTER the response is sent, so email failures
    //    never block or break the checkout flow.
    if (orderId) {
      after(async () => {
        try {
          await sendOrderEmails(orderId)
        } catch (err) {
          console.error("[email] Failed to send order confirmation emails:", err)
        }
      })
    }

    return apiSuccess({ verified: true })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}

/**
 * Fetches full order data with booking details and sends
 * confirmation emails to the buyer and admin.
 * All errors are caught internally — never throws.
 */
async function sendOrderEmails(orderId: string) {
  // Fetch the order with its bookings + activity/pricing details
  const orderData = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: {
      bookings: {
        with: {
          activity: true,
          pricingOption: true,
        },
      },
    },
  })

  if (!orderData) {
    console.error("[email] Order not found for email:", orderId)
    return
  }

  // Generate QR codes for each booking in parallel (async-parallel)
  const items = await Promise.all(
    orderData.bookings.map(async (b) => {
      const qrCodeUrl = await generateQRCode(b.qrData)
      return {
        activityName: b.activity?.name ?? "Unknown Activity",
        packageLabel: b.selectedOption ?? b.pricingOption?.label ?? "Standard",
        bookingCode: b.bookingCode,
        bookingDate: b.bookingDate,
        playerCount: b.playerCount,
        subtotal: `₹${b.subtotal}`,
        qrCodeUrl,
      }
    })
  )

  // Admin items don't need QR codes
  const adminItems = items.map(({ qrCodeUrl, ...rest }) => rest)

  // Send both emails concurrently — each individually wrapped so one
  // failure doesn't prevent the other from being sent (async-parallel).
  const emailResults = await Promise.allSettled([
    // Email to the buyer (with QR codes)
    sendEmail({
      to: orderData.customerEmail,
      subject: `Order Confirmed — ${orderData.orderCode} | High Octane`,
      react: OrderConfirmationEmail({
        customerName: orderData.customerName,
        orderCode: orderData.orderCode,
        items,
        subtotal: orderData.subtotal,
        couponCode: orderData.couponCode,
        couponDiscount: orderData.couponDiscount,
        giftCardDiscount: orderData.giftCardDiscount,
        totalAmount: orderData.totalAmount,
      }),
    }),

    // Email to admin (no QR codes)
    sendEmail({
      to: ADMIN_EMAIL,
      subject: `New Order: ${orderData.orderCode} — ${orderData.customerName}`,
      react: AdminNewOrderEmail({
        orderCode: orderData.orderCode,
        customerName: orderData.customerName,
        customerEmail: orderData.customerEmail,
        customerPhone: orderData.customerPhone,
        items: adminItems,
        subtotal: orderData.subtotal,
        couponCode: orderData.couponCode,
        couponDiscount: orderData.couponDiscount,
        giftCardDiscount: orderData.giftCardDiscount,
        totalAmount: orderData.totalAmount,
      }),
    }),
  ])

  // Log any failures for observability
  emailResults.forEach((result, i) => {
    const target = i === 0 ? orderData.customerEmail : ADMIN_EMAIL
    if (result.status === "rejected") {
      console.error(`[email] Failed to send to ${target}:`, result.reason)
    }
  })
}
