import { db } from "@/lib/db"
import { activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq } from "drizzle-orm"
import { getSessionFromRequest } from "@/lib/auth-helpers"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const showAll = searchParams.get("all") === "true"

    let whereClause = eq(activities.isActive, true)

    if (showAll) {
      const session = await getSessionFromRequest(req as any)
      const isAdmin = session?.user?.role === "admin" || session?.user?.role === "staff"
      if (isAdmin) {
        whereClause = undefined as any
      }
    }

    const data = await db.query.activities.findMany({
      where: whereClause,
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

