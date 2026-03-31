import { db } from "@/lib/db"
import { activities, timeSlots, bookings, slotBlocks } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and, sql, notInArray, inArray, or } from "drizzle-orm"
import { parseISO, isWeekend } from "date-fns"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const activityId = searchParams.get("activityId")
  const date = searchParams.get("date")

  if (!activityId || !date) {
    return apiError("activityId and date are required", 400)
  }

  try {
    const parsedDate = parseISO(date)
    const isWknd = isWeekend(parsedDate)
    const dayTypes = isWknd ? ["weekend", "peak"] : ["weekday", "peak"]

    // 1. Fetch active slots for this activity
    const slots = await db.query.timeSlots.findMany({
      where: and(
        eq(timeSlots.activityId, activityId),
        eq(timeSlots.isActive, true),
        inArray(timeSlots.dayType, dayTypes as any)
      ),
      orderBy: (timeSlots, { asc }) => [asc(timeSlots.startTime)],
    })

    if (slots.length === 0) return apiSuccess([])

    // 2. Fetch slot blocks for this date
    const blocks = await db.query.slotBlocks.findMany({
      where: eq(slotBlocks.blockedDate, date),
    })
    const blockedSlotIds = new Set(blocks.map(b => b.timeSlotId))

    // 3. Fetch current bookings to calculate available spots
    const bookedCounts = await db
      .select({
        timeSlotId: bookings.timeSlotId,
        bookedPlayers: sql<number>`SUM(${bookings.playerCount})`.mapWith(Number),
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.bookingDate, date),
          notInArray(bookings.status, ["cancelled", "expired"])
        )
      )
      .groupBy(bookings.timeSlotId)

    const bookedMap = new Map(bookedCounts.map(b => [b.timeSlotId, b.bookedPlayers]))

    // 4. Build response
    const availability = slots.map(slot => {
      const bookedPlayers = bookedMap.get(slot.id) || 0
      const isBlocked = blockedSlotIds.has(slot.id)
      const availableSpots = isBlocked ? 0 : Math.max(0, slot.maxCapacity - bookedPlayers)
      
      return {
        ...slot,
        isBlocked,
        bookedPlayers,
        availableSpots,
        isFull: availableSpots <= 0,
      }
    })

    return apiSuccess(availability)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
