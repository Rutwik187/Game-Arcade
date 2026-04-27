import { db } from "@/lib/db"
import { activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq } from "drizzle-orm"

export async function GET() {
  try {
    const data = await db.query.activities.findMany({
      where: eq(activities.isActive, true),
      with: {
        gamePricing: {
          where: (pricing, { eq }) => eq(pricing.isDeleted, false)
        },
      },
      orderBy: (activities, { asc }) => [asc(activities.sortOrder)],
    })
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
