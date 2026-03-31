import { db } from "@/lib/db"
import { pricing, activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { updatePricingSchema } from "@/lib/validations/pricing"
import { eq, and, asc } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const activityId = searchParams.get("activityId")
  if (!activityId) return apiError("activityId required", 400)

  try {
    const data = await db.query.pricing.findMany({
      where: eq(pricing.activityId, activityId),
      orderBy: [asc(pricing.dayType), asc(pricing.startTime)],
    })
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const body = await req.json()
    const result = updatePricingSchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    await db.transaction(async (tx) => {
      for (const update of result.data.updates) {
        await tx
          .update(pricing)
          .set({ pricePerPerson: update.pricePerPerson.toString(), updatedAt: new Date() })
          .where(eq(pricing.id, update.id))
      }
      
      // Touch activity updatedAt to bust cache
      const firstPricing = await tx.query.pricing.findFirst({
        where: eq(pricing.id, result.data.updates[0].id)
      })
      if (firstPricing) {
        await tx.update(activities).set({ updatedAt: new Date() }).where(eq(activities.id, firstPricing.activityId))
      }
    })

    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
