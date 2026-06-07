import { db } from "@/lib/db"
import { combos } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { id } = await params

  let body: { discountedPrice?: number; isActive?: boolean }
  try {
    body = await req.json()
  } catch {
    return apiError("Invalid JSON body", 400)
  }

  if (body.discountedPrice === undefined && body.isActive === undefined) {
    return apiError("At least discountedPrice (number) or isActive (boolean) is required", 400)
  }

  const updates: any = {}

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      return apiError("isActive must be a boolean", 400)
    }
    updates.isActive = body.isActive
  }

  let finalPrice = 0
  let isPriceUpdated = false

  if (body.discountedPrice !== undefined) {
    if (typeof body.discountedPrice !== "number") {
      return apiError("discountedPrice must be a number", 400)
    }
    const newPrice = Math.round(body.discountedPrice * 100) / 100
    if (newPrice < 0) return apiError("Price cannot be negative", 400)
    finalPrice = newPrice
    isPriceUpdated = true
    updates.discountedPrice = String(newPrice)
  }

  try {
    const existing = await db.query.combos.findFirst({ where: eq(combos.id, id) })
    if (!existing) return apiError("Combo not found", 404)

    if (isPriceUpdated) {
      const origPrice = Number(existing.originalPrice)
      const newDiscountPct =
        origPrice > 0 && finalPrice < origPrice
          ? Math.round(((origPrice - finalPrice) / origPrice) * 100)
          : 0
      updates.discountPercent = newDiscountPct
    }

    const [updated] = await db
      .update(combos)
      .set(updates)
      .where(eq(combos.id, id))
      .returning()

    return apiSuccess({
      id: updated.id,
      discountedPrice: updated.discountedPrice,
      discountPercent: updated.discountPercent,
      isActive: updated.isActive,
    })
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}
