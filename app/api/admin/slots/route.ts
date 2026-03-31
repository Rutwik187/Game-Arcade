import { db } from "@/lib/db"
import { timeSlots, bookings, slotBlocks } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, and, sql, notInArray, asc, between } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const activityId = searchParams.get("activityId")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")
  const date = searchParams.get("date") || startDate

  if (!activityId) return apiError("activityId required", 400)

  try {
    const slots = await db.query.timeSlots.findMany({
      where: eq(timeSlots.activityId, activityId),
      orderBy: [asc(timeSlots.startTime)],
    })

    if (!date) return apiSuccess(slots)

    // Handle range if provided, else use single date
    const finalEndDate = endDate || date
    
    // 1. Fetch blocks in range
    const blocks = await db.query.slotBlocks.findMany({
      where: between(slotBlocks.blockedDate, date, finalEndDate),
    })

    // 2. Fetch bookings in range
    const bookedRes = await db
      .select({
        timeSlotId: bookings.timeSlotId,
        bookingDate: bookings.bookingDate,
        bookedPlayers: sql<number>`SUM(${bookings.playerCount})`.mapWith(Number),
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.activityId, activityId),
          between(bookings.bookingDate, date, finalEndDate),
          notInArray(bookings.status, ["cancelled", "expired"])
        )
      )
      .groupBy(bookings.timeSlotId, bookings.bookingDate)

    return apiSuccess({
      slots,
      blocks,
      bookings: bookedRes
    })
  } catch (error: any) {
    console.error("Admin Slots GET Error:", error)
    return apiError(error.message, 500)
  }
}

export async function POST(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const data = await req.json()
    const [newSlot] = await db.insert(timeSlots).values(data).returning()
    return apiSuccess(newSlot)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
