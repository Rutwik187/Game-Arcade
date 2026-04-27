import { db } from "@/lib/db"
import { activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, and } from "drizzle-orm"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const data = await db.query.activities.findFirst({
      where: and(
        eq(activities.slug, slug),
        eq(activities.isActive, true)
      ),
      with: {
        gamePricing: {
          where: (pricing, { eq }) => eq(pricing.isDeleted, false)
        },
      },
    })

    if (!data) return apiError("Activity not found", 404)
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
