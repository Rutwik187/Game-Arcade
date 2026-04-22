import { db } from "@/lib/db"
import { combos } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { id } = await params

  let body: { discountedPrice?: number }
  try {
    body = await req.json()
  } catch {
    return apiError("Invalid JSON body", 400)
  }

  if (body.discountedPrice === undefined || typeof body.discountedPrice !== "number") {
    return apiError("discountedPrice (number) is required", 400)
  }

  const newPrice = Math.round(body.discountedPrice * 100) / 100
  if (newPrice < 0) return apiError("Price cannot be negative", 400)

  try {
    const existing = await db.query.combos.findFirst({ where: eq(combos.id, id) })
    if (!existing) return apiError("Combo not found", 404)

    const origPrice = Number(existing.originalPrice)
    const newDiscountPct =
      origPrice > 0 && newPrice < origPrice
        ? Math.round(((origPrice - newPrice) / origPrice) * 100)
        : 0

    const [updated] = await db
      .update(combos)
      .set({
        discountedPrice: String(newPrice),
        discountPercent: newDiscountPct,
      })
      .where(eq(combos.id, id))
      .returning()

    return apiSuccess({
      id: updated.id,
      discountedPrice: updated.discountedPrice,
      discountPercent: updated.discountPercent,
    })
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}
