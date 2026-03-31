import { db } from "@/lib/db"
import { bookings, payments, activities, timeSlots, giftCards, pricing } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { createBookingSchema } from "@/lib/validations/booking"
import { generateBookingCode } from "@/lib/utils/booking"
import { generateQRCode } from "@/lib/utils/qr"
import { sendEmail } from "@/lib/email"
import { BookingConfirmationEmail, AdminNewBookingEmail } from "@/lib/email/templates"
import { eq, and, sql, notInArray, desc } from "drizzle-orm"
import { env } from "@/lib/env"
import { parseISO, isWeekend } from "date-fns"
import { getSessionFromRequest } from "@/lib/auth-helpers"

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req as any)
  const { searchParams } = new URL(req.url)
  const code = searchParams.get("code")
  const email = searchParams.get("email")

  try {
    let query = db.select().from(bookings).$dynamic()
    const filters = []

    if (session?.user) {
      filters.push(eq(bookings.userId, session.user.id))
    } else if (code) {
      filters.push(eq(bookings.bookingCode, code))
    } else if (email) {
      filters.push(eq(bookings.customerEmail, email))
    } else {
      return apiError("Authentication required or provide booking code/email", 401)
    }

    const results = await db.query.bookings.findMany({
      where: and(...filters),
      with: { activity: true, timeSlot: true, payment: true },
      orderBy: [desc(bookings.createdAt)]
    })

    return apiSuccess(results)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function POST(req: Request) {
  const session = await getSessionFromRequest(req as any)
  try {
    const body = await req.json()
    const result = createBookingSchema.safeParse(body)
    
    if (!result.success) {
      return apiError("Validation failed", 400, result.error.flatten())
    }

    const data = result.data

    // 1. Fetch activity and timeslot
    const activity = await db.query.activities.findFirst({
      where: and(eq(activities.id, data.activityId), eq(activities.isActive, true))
    })
    const slot = await db.query.timeSlots.findFirst({
      where: and(eq(timeSlots.id, data.timeSlotId), eq(timeSlots.isActive, true))
    })

    if (!activity || !slot) return apiError("Activity or Slot not found", 404)

    // 2. Fetch Price (Server-side)
    const isWknd = isWeekend(parseISO(data.bookingDate))
    const dayTypeStr = isWknd ? "weekend" : "weekday"

    const priceTier = await db.query.pricing.findFirst({
      where: and(
        eq(pricing.activityId, data.activityId),
        eq(pricing.dayType, dayTypeStr),
        sql`${slot.startTime} >= ${pricing.startTime}`,
        sql`${slot.startTime} < ${pricing.endTime}`,
        eq(pricing.isActive, true)
      )
    })

    if (!priceTier) {
        return apiError("Pricing tier not found for this time and date", 400)
    }

    const pricePerPerson = Number(priceTier.pricePerPerson)

    // 3. Check availability
    const booked = await db
      .select({ count: sql<number>`SUM(${bookings.playerCount})`.mapWith(Number) })
      .from(bookings)
      .where(
        and(
          eq(bookings.timeSlotId, data.timeSlotId),
          eq(bookings.bookingDate, data.bookingDate),
          notInArray(bookings.status, ["cancelled", "expired"])
        )
      )

    const bookedPlayers = booked[0]?.count || 0
    if (bookedPlayers + data.playerCount > slot.maxCapacity) {
      return apiError("Required slots are no longer available", 409)
    }

    // 4. Handle Gift Card / Coupons
    let discountAmount = 0
    if (data.giftCardCode) {
      const gc = await db.query.giftCards.findFirst({
        where: and(eq(giftCards.code, data.giftCardCode), eq(giftCards.status, "active"))
      })
      if (gc) {
        discountAmount = Math.min(Number(gc.remainingAmount), pricePerPerson * data.playerCount)
        await db.update(giftCards).set({
          remainingAmount: sql`${giftCards.remainingAmount} - ${discountAmount}`,
          status: sql`CASE WHEN ${giftCards.remainingAmount} - ${discountAmount} <= 0 THEN 'redeemed' ELSE 'active' END`
        }).where(eq(giftCards.id, gc.id))
      }
    }

    const subtotal = pricePerPerson * data.playerCount
    const totalAmount = Math.max(0, subtotal - discountAmount)
    const bookingCode = generateBookingCode()
    const qrData = JSON.stringify({ code: bookingCode, activityId: data.activityId, date: data.bookingDate })

    // 5. Create booking
    const [newBooking] = await db.insert(bookings).values({
      bookingCode,
      qrData,
      activityId: data.activityId,
      timeSlotId: data.timeSlotId,
      bookingDate: data.bookingDate,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      playerCount: data.playerCount,
      specialRequests: data.specialRequests,
      pricePerPerson: pricePerPerson.toString(),
      subtotal: subtotal.toString(),
      discountAmount: discountAmount.toString(),
      totalAmount: totalAmount.toString(),
      giftCardCode: data.giftCardCode,
      couponCode: data.couponCode,
      userId: session?.user.id,
    }).returning()

    // 6. Create pending payment
    await db.insert(payments).values({
      bookingId: newBooking.id,
      amount: totalAmount.toString(),
      status: "pending",
      isMocked: true,
    })

    const bookingResult = { newBooking, bookingCode, qrData }

    // 4. Generate QR and Send Emails (Fire-and-forget)
    const qrCodeDataUrl = await generateQRCode(bookingResult.qrData)
    
    sendEmail({
      to: data.customerEmail,
      subject: "Booking Confirmation - High Octane",
      react: BookingConfirmationEmail({
        customerName: data.customerName,
        bookingCode: bookingResult.bookingCode,
        activityName: activity.name,
        bookingDate: data.bookingDate,
        timeSlot: `${slot.startTime} - ${slot.endTime}`,
        playerCount: data.playerCount,
        totalAmount: `₹${bookingResult.newBooking.totalAmount}`,
        qrCodeUrl: qrCodeDataUrl,
        instructions: activity.rules.split("\n"),
      })
    }).catch(console.error)

    sendEmail({
      to: env.RESEND_FROM_EMAIL,
      subject: `New Booking: ${bookingResult.bookingCode}`,
      react: AdminNewBookingEmail({
        bookingCode: bookingResult.bookingCode,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        activityName: activity.name,
        bookingDate: data.bookingDate,
        timeSlot: `${slot.startTime} - ${slot.endTime}`,
        playerCount: data.playerCount,
        totalAmount: `₹${bookingResult.newBooking.totalAmount}`,
      })
    }).catch(console.error)

    return apiSuccess({
      bookingId: bookingResult.newBooking.id,
      bookingCode: bookingResult.bookingCode,
      qrCodeDataUrl
    })

  } catch (error: any) {
    if (error.message === "CAPACITY_EXCEEDED") {
      return apiError("Required slots are no longer available", 409)
    }
    return apiError(error.message, 500)
  }
}
