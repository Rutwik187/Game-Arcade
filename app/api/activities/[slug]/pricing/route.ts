import { db } from "@/lib/db"
import { gamePricing, activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and, asc } from "drizzle-orm"

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  try {
    const activity = await db.query.activities.findFirst({
      where: eq(activities.slug, slug),
    })

    if (!activity) return apiError("Activity not found", 404)

    const pricingOptions = await db.query.gamePricing.findMany({
      where: and(
        eq(gamePricing.activityId, activity.id),
        eq(gamePricing.isActive, true),
        eq(gamePricing.isDeleted, false)
      ),
      orderBy: [asc(gamePricing.sortOrder), asc(gamePricing.price)],
    })

    return apiSuccess(pricingOptions)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
