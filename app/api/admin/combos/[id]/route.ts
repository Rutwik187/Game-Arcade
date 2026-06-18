import { db } from "@/lib/db"
import { combos, activities, gamePricing, bookings } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { comboBundleLineSchema } from "@/lib/combo-spec"
import { eq, and, inArray } from "drizzle-orm"
import { z } from "zod"

// ── Validation ────────────────────────────────────────────────────────────────

const patchComboSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(1000).optional(),
  bundleSpec: z.array(comboBundleLineSchema).min(1).optional(),
  discountedPrice: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
  validUntil: z.string().datetime().nullable().optional(),
  sortOrder: z.number().int().optional(),
})

// ── Helpers ───────────────────────────────────────────────────────────────────

async function deriveFromBundleSpec(lines: z.infer<typeof comboBundleLineSchema>[]) {
  const slugs = [...new Set(lines.map((l) => l.activitySlug))]
  const priceIds = [...new Set(lines.map((l) => l.pricingOptionId))]

  const [actRows, priceRows] = await Promise.all([
    db.query.activities.findMany({ where: inArray(activities.slug, slugs) }),
    db.query.gamePricing.findMany({ where: inArray(gamePricing.id, priceIds) }),
  ])

  const actBySlug = new Map(actRows.map((a) => [a.slug, a]))
  const priceById = new Map(priceRows.map((p) => [p.id, p]))

  let totalCatalogPrice = 0
  for (const line of lines) {
    const act = actBySlug.get(line.activitySlug)
    if (!act) throw new Error(`Activity "${line.activitySlug}" not found`)
    const pkg = priceById.get(line.pricingOptionId)
    if (!pkg) throw new Error(`Pricing option "${line.pricingOptionId}" not found`)
    if (pkg.activityId !== act.id) {
      throw new Error(`Pricing option "${pkg.label}" does not belong to activity "${act.name}"`)
    }
    totalCatalogPrice += Number(pkg.price)
  }

  return {
    originalPrice: totalCatalogPrice,
    activitiesIncluded: JSON.stringify(slugs),
  }
}

function calcDiscountPercent(original: number, discounted: number): number {
  if (original <= 0 || discounted >= original) return 0
  return Math.round(((original - discounted) / original) * 100)
}

// ── PATCH (update a combo) ────────────────────────────────────────────────────

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { id } = await params

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return apiError("Invalid JSON body", 400)
  }

  const parsed = patchComboSchema.safeParse(body)
  if (!parsed.success) {
    return apiError("Validation failed", 400, parsed.error.flatten())
  }

  const data = parsed.data
  if (Object.keys(data).length === 0) {
    return apiError("At least one field to update is required", 400)
  }

  try {
    const existing = await db.query.combos.findFirst({ where: eq(combos.id, id) })
    if (!existing) return apiError("Combo not found", 404)

    const updates: Record<string, any> = {}

    if (data.name !== undefined) updates.name = data.name
    if (data.description !== undefined) updates.description = data.description
    if (data.isActive !== undefined) updates.isActive = data.isActive
    if (data.sortOrder !== undefined) updates.sortOrder = data.sortOrder
    if (data.validUntil !== undefined) {
      updates.validUntil = data.validUntil ? new Date(data.validUntil) : null
    }

    // If bundleSpec changes, recalculate original price and activities
    let effectiveOriginalPrice = Number(existing.originalPrice)

    if (data.bundleSpec !== undefined) {
      const derived = await deriveFromBundleSpec(data.bundleSpec)
      updates.bundleSpec = JSON.stringify(data.bundleSpec)
      updates.originalPrice = String(derived.originalPrice)
      updates.activitiesIncluded = derived.activitiesIncluded
      effectiveOriginalPrice = derived.originalPrice
    }

    // If discounted price changes, recalculate discount percent
    if (data.discountedPrice !== undefined) {
      const roundedPrice = Math.round(data.discountedPrice * 100) / 100
      if (roundedPrice < 0) return apiError("Price cannot be negative", 400)
      updates.discountedPrice = String(roundedPrice)
      updates.discountPercent = calcDiscountPercent(effectiveOriginalPrice, roundedPrice)
    } else if (data.bundleSpec !== undefined) {
      // bundleSpec changed but price didn't — recalculate percent with existing discounted price
      const existingDisc = Number(existing.discountedPrice)
      updates.discountPercent = calcDiscountPercent(effectiveOriginalPrice, existingDisc)
    }

    const [updated] = await db
      .update(combos)
      .set(updates)
      .where(eq(combos.id, id))
      .returning()

    return apiSuccess({
      id: updated.id,
      name: updated.name,
      description: updated.description,
      originalPrice: updated.originalPrice,
      discountedPrice: updated.discountedPrice,
      discountPercent: updated.discountPercent,
      isActive: updated.isActive,
      sortOrder: updated.sortOrder,
      validUntil: updated.validUntil?.toISOString() ?? null,
      bundleSpec: updated.bundleSpec,
    })
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}

// ── DELETE (hard-delete: removes combo from DB) ──────────────────────────────

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  const { id } = await params

  try {
    const existing = await db.query.combos.findFirst({ where: eq(combos.id, id) })
    if (!existing) return apiError("Combo not found", 404)

    // Check for pending bookings referencing this combo
    const pendingBookings = await db.query.bookings.findMany({
      where: and(
        eq(bookings.comboId, id),
        eq(bookings.status, "pending")
      ),
    })

    if (pendingBookings.length > 0) {
      return apiError(
        `Cannot delete combo with ${pendingBookings.length} pending booking(s). Cancel them first or disable the combo instead.`,
        409
      )
    }

    // Hard-delete — bookings FK is ON DELETE SET NULL so past bookings are safe
    await db.delete(combos).where(eq(combos.id, id))

    return apiSuccess({ id, deleted: true })
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}
