import { db } from "@/lib/db"
import { gamePricing, activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { createPricingOptionSchema, updatePricingOptionSchema } from "@/lib/validations/pricing"
import { eq, asc, and, ne } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const activityId = searchParams.get("activityId")
  if (!activityId) return apiError("activityId required", 400)

  try {
    const data = await db.query.gamePricing.findMany({
      where: eq(gamePricing.activityId, activityId),
      orderBy: [asc(gamePricing.sortOrder), asc(gamePricing.price)],
    })
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function POST(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const body = await req.json()
    const result = createPricingOptionSchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    const data = result.data

    const [newPricing] = await db.transaction(async (tx) => {
      if (data.isMostPopular) {
        await tx
          .update(gamePricing)
          .set({ isMostPopular: false, updatedAt: new Date() })
          .where(eq(gamePricing.activityId, data.activityId))
      }

      return tx
        .insert(gamePricing)
        .values({
          activityId: data.activityId,
          label: data.label,
          pricingType: data.pricingType,
          price: data.price.toString(),
          quantity: data.quantity ?? null,
          durationMinutes: data.durationMinutes ?? null,
          description: data.description ?? null,
          isActive: data.isActive,
          isMostPopular: data.isMostPopular,
        })
        .returning()
    })

    await db.update(activities).set({ updatedAt: new Date() }).where(eq(activities.id, data.activityId))

    return apiSuccess(newPricing)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const body = await req.json()
    const result = updatePricingOptionSchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    const data = result.data

    const existing = await db.query.gamePricing.findFirst({
      where: eq(gamePricing.id, data.id!),
    })
    if (!existing) return apiError("Pricing option not found", 404)

    const [updatedPricing] = await db.transaction(async (tx) => {
      if (data.isMostPopular === true) {
        await tx
          .update(gamePricing)
          .set({ isMostPopular: false, updatedAt: new Date() })
          .where(
            and(
              eq(gamePricing.activityId, existing.activityId),
              ne(gamePricing.id, data.id!)
            )
          )
      }

      return tx
        .update(gamePricing)
        .set({
          label: data.label,
          pricingType: data.pricingType,
          price: data.price ? data.price.toString() : undefined,
          quantity: data.quantity ?? undefined,
          durationMinutes: data.durationMinutes ?? undefined,
          description: data.description ?? undefined,
          isActive: data.isActive,
          isMostPopular: data.isMostPopular,
          updatedAt: new Date(),
        })
        .where(eq(gamePricing.id, data.id!))
        .returning()
    })

    if (updatedPricing) {
      await db.update(activities).set({ updatedAt: new Date() }).where(eq(activities.id, updatedPricing.activityId))
    }

    return apiSuccess(updatedPricing)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function DELETE(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return apiError("id required", 400)

  try {
    const [deletedPricing] = await db.delete(gamePricing).where(eq(gamePricing.id, id)).returning()
    
    if (deletedPricing) {
      await db.update(activities).set({ updatedAt: new Date() }).where(eq(activities.id, deletedPricing.activityId))
    }

    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
