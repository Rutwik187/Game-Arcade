import { db } from "@/lib/db"
import { dailyOffers, activities, gamePricing } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { parseBundleSpec, comboBundleLineSchema } from "@/lib/combo-spec"
import { DAILY_OFFERS_CACHE_TAG, hydrateDailyOffer, hydrateDailyOffers } from "@/lib/daily-offer-server"
import { revalidateTag } from "next/cache"
import { asc, inArray } from "drizzle-orm"
import { z } from "zod"

// ── Validation ────────────────────────────────────────────────────────────────

const createDailyOfferSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  tagline: z.string().max(200).optional().default(""),
  description: z.string().min(1, "Description is required").max(1000),
  image: z.string().nullable().optional(),
  bundleSpec: z.array(comboBundleLineSchema).min(1, "At least one activity line is required"),
  discountedPrice: z.number().min(0, "Price cannot be negative"),
  offerDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  isActive: z.boolean().optional().default(true),
  validUntil: z.string().datetime().nullable().optional(),
  sortOrder: z.number().int().optional().default(0),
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

// ── GET ───────────────────────────────────────────────────────────────────────

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const rows = await db.query.dailyOffers.findMany({
      orderBy: [asc(dailyOffers.sortOrder), asc(dailyOffers.name)],
    })

    const byId = new Map(rows.map((row) => [row.id, row]))
    const dtos = await hydrateDailyOffers(rows)

    const data = dtos.map((dto) => {
      const row = byId.get(dto.id)!
      return {
        ...dto,
        isActive: row.isActive,
        validUntil: row.validUntil?.toISOString() ?? null,
        bundleSpec: row.bundleSpec,
      }
    })

    return apiSuccess(data)
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}

// ── POST ──────────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return apiError("Invalid JSON body", 400)
  }

  const parsed = createDailyOfferSchema.safeParse(body)
  if (!parsed.success) {
    return apiError("Validation failed", 400, parsed.error.flatten())
  }

  const { name, tagline, description, image, bundleSpec, discountedPrice, offerDate, isActive, validUntil, sortOrder } = parsed.data

  try {
    const { originalPrice, activitiesIncluded } = await deriveFromBundleSpec(bundleSpec)
    const roundedPrice = Math.round(discountedPrice * 100) / 100
    const discountPercent = calcDiscountPercent(originalPrice, roundedPrice)

    const [created] = await db
      .insert(dailyOffers)
      .values({
        name,
        tagline: tagline ?? "",
        description,
        image: image ?? null,
        originalPrice: String(originalPrice),
        discountedPrice: String(roundedPrice),
        discountPercent,
        bundleSpec: JSON.stringify(bundleSpec),
        activitiesIncluded,
        offerDate: offerDate ?? null,
        isActive,
        validUntil: validUntil ? new Date(validUntil) : null,
        sortOrder,
      })
      .returning()

    const lines = parseBundleSpec(created.bundleSpec)
    const dto = await hydrateDailyOffer(created, lines)

    revalidateTag(DAILY_OFFERS_CACHE_TAG, "max")

    return apiSuccess(
      dto
        ? {
            ...dto,
            isActive: created.isActive,
            validUntil: created.validUntil?.toISOString() ?? null,
            bundleSpec: created.bundleSpec,
          }
        : created,
      201
    )
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}
