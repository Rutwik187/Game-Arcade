import { db } from "@/lib/db"
import { dailyOffers, activities, gamePricing } from "@/lib/db/app-schema"
import { and, asc, eq, gt, isNull, or, inArray } from "drizzle-orm"
import { parseBundleSpec, type ComboBundleLine } from "@/lib/combo-spec"

// Re-use combo hydration types — daily offers share the same line structure
export type DailyOfferLineDTO = {
  activity: {
    id: string
    slug: string
    name: string
    image: string | null
    type: string
  }
  packageLabel: string
  catalogUnitPrice: string
  quantity: number | null
  pricingType: string
}

export type DailyOfferDTO = {
  id: string
  name: string
  tagline: string
  description: string
  image: string | null
  originalPrice: string
  discountedPrice: string
  discountPercent: number
  sortOrder: number | null
  offerDate: string | null
  lines: DailyOfferLineDTO[]
  summaryLines: string[]
}

export async function hydrateDailyOffer(
  row: typeof dailyOffers.$inferSelect,
  lines: ComboBundleLine[]
): Promise<DailyOfferDTO | null> {
  if (!lines.length) return null

  const slugSet = [...new Set(lines.map((l) => l.activitySlug))]
  const idSet = [...new Set(lines.map((l) => l.pricingOptionId))]

  const [actRows, priceRows] = await Promise.all([
    db.query.activities.findMany({
      where: and(inArray(activities.slug, slugSet), eq(activities.isActive, true)),
    }),
    db.query.gamePricing.findMany({
      where: inArray(gamePricing.id, idSet as string[]),
    }),
  ])

  const actIds = actRows.map((a) => a.id)
  const activePriceRows = actIds.length > 0
    ? await db.query.gamePricing.findMany({
        where: and(inArray(gamePricing.activityId, actIds), eq(gamePricing.isActive, true)),
      })
    : []

  const bySlug = new Map(actRows.map((a) => [a.slug, a]))
  const byPriceId = new Map(priceRows.map((p) => [p.id, p]))
  const activeFallbackByActId = new Map<string, typeof gamePricing.$inferSelect>()
  for (const p of activePriceRows) {
    if (!activeFallbackByActId.has(p.activityId)) {
      activeFallbackByActId.set(p.activityId, p)
    }
  }

  const lineDTOs: DailyOfferLineDTO[] = []
  for (const spec of lines) {
    const act = bySlug.get(spec.activitySlug)
    if (!act) return null

    let pkg = byPriceId.get(spec.pricingOptionId)
    if (!pkg || pkg.activityId !== act.id) {
      pkg = activeFallbackByActId.get(act.id)
    }

    if (!pkg) return null
    lineDTOs.push({
      activity: {
        id: act.id,
        slug: act.slug,
        name: act.name,
        image: act.image,
        type: act.type,
      },
      packageLabel: pkg.label,
      catalogUnitPrice: String(pkg.price),
      quantity: pkg.quantity,
      pricingType: pkg.pricingType,
    })
  }

  const summaryLines = lineDTOs.map((l) => `${l.activity.name} — ${l.packageLabel}`)

  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    image: row.image ?? null,
    originalPrice: String(row.originalPrice),
    discountedPrice: String(row.discountedPrice),
    discountPercent: row.discountPercent,
    sortOrder: row.sortOrder,
    offerDate: row.offerDate,
    lines: lineDTOs,
    summaryLines,
  }
}

/**
 * List active daily offers for today (or offers with no specific date).
 */
export async function listActiveDailyOffersDTO(): Promise<DailyOfferDTO[]> {
  const now = new Date()
  // Compute "today" in IST (Asia/Kolkata) so it matches the admin's date picker
  const todayStr = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) // "YYYY-MM-DD"

  const rows = await db.query.dailyOffers.findMany({
    where: and(
      eq(dailyOffers.isActive, true),
      or(isNull(dailyOffers.validUntil), gt(dailyOffers.validUntil, now)),
      // Show offers for today OR offers with no specific date
      or(isNull(dailyOffers.offerDate), eq(dailyOffers.offerDate, todayStr))
    ),
    orderBy: [asc(dailyOffers.sortOrder), asc(dailyOffers.name)],
  })

  const out: DailyOfferDTO[] = []
  for (const row of rows) {
    const lines = parseBundleSpec(row.bundleSpec)
    const dto = await hydrateDailyOffer(row, lines)
    if (dto) out.push(dto)
  }
  return out
}
