import { db } from "@/lib/db"
import { dailyOffers, activities, gamePricing } from "@/lib/db/app-schema"
import { and, asc, eq, gt, isNull, or, inArray } from "drizzle-orm"
import { unstable_cache } from "next/cache"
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

type DailyOfferRow = typeof dailyOffers.$inferSelect
type ActivityRow = typeof activities.$inferSelect
type PricingRow = typeof gamePricing.$inferSelect

type OfferEntry = { row: DailyOfferRow; lines: ComboBundleLine[] }

/** Cache tag for every cached read of the public offer list. */
export const DAILY_OFFERS_CACHE_TAG = "daily-offers"

/** "YYYY-MM-DD" in IST — matches the date the admin picks in the offer form. */
function istToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
}

// ── Hydration ─────────────────────────────────────────────────────────────────

/**
 * Turns offer rows into DTOs using two database round trips for the whole
 * batch, not two per offer.
 *
 * Every bundle spec is collected first, so the activity and pricing lookups run
 * once over the union of all slugs and pricing ids. The fallback pricing rows
 * come from a sub-select on activity slug, which keeps that query in the same
 * parallel wave instead of waiting for activity ids to come back.
 *
 * An offer whose spec no longer resolves to a live activity and package is
 * dropped from the result.
 */
async function hydrateEntries(entries: OfferEntry[]): Promise<DailyOfferDTO[]> {
  const usable = entries.filter((e) => e.lines.length > 0)
  if (usable.length === 0) return []

  const slugs = [...new Set(usable.flatMap((e) => e.lines.map((l) => l.activitySlug)))]
  const priceIds = [...new Set(usable.flatMap((e) => e.lines.map((l) => l.pricingOptionId)))]

  const activeActivityIds = db
    .select({ id: activities.id })
    .from(activities)
    .where(and(inArray(activities.slug, slugs), eq(activities.isActive, true)))

  const [actRows, priceRows] = await Promise.all([
    db.query.activities.findMany({
      where: and(inArray(activities.slug, slugs), eq(activities.isActive, true)),
    }),
    db.query.gamePricing.findMany({
      // Both the exact packages the specs name and the active packages we fall
      // back to when a named one is stale, in a single query.
      where: or(
        inArray(gamePricing.id, priceIds),
        and(eq(gamePricing.isActive, true), inArray(gamePricing.activityId, activeActivityIds)),
      ),
      orderBy: [asc(gamePricing.sortOrder), asc(gamePricing.createdAt)],
    }),
  ])

  const bySlug = new Map(actRows.map((a) => [a.slug, a]))
  const byPriceId = new Map(priceRows.map((p) => [p.id, p]))
  const activeFallbackByActId = new Map<string, PricingRow>()
  for (const p of priceRows) {
    if (p.isActive && !activeFallbackByActId.has(p.activityId)) {
      activeFallbackByActId.set(p.activityId, p)
    }
  }

  const out: DailyOfferDTO[] = []
  for (const entry of usable) {
    const dto = buildOfferDTO(entry, bySlug, byPriceId, activeFallbackByActId)
    if (dto) out.push(dto)
  }
  return out
}

/** Pure assembly step — no database access. */
function buildOfferDTO(
  { row, lines }: OfferEntry,
  bySlug: Map<string, ActivityRow>,
  byPriceId: Map<string, PricingRow>,
  activeFallbackByActId: Map<string, PricingRow>,
): DailyOfferDTO | null {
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

/** Hydrates a batch of rows, parsing each row's bundle spec. Order is kept. */
export async function hydrateDailyOffers(rows: DailyOfferRow[]): Promise<DailyOfferDTO[]> {
  return hydrateEntries(rows.map((row) => ({ row, lines: parseBundleSpec(row.bundleSpec) })))
}

/** Single-row convenience wrapper around {@link hydrateDailyOffers}. */
export async function hydrateDailyOffer(
  row: DailyOfferRow,
  lines: ComboBundleLine[],
): Promise<DailyOfferDTO | null> {
  const [dto] = await hydrateEntries([{ row, lines }])
  return dto ?? null
}

// ── Public list ───────────────────────────────────────────────────────────────

/**
 * List active daily offers for today (or offers with no specific date).
 *
 * Reads the database on every call. Prefer {@link getCachedDailyOffers} for
 * anything on a request path.
 */
export async function listActiveDailyOffersDTO(): Promise<DailyOfferDTO[]> {
  const now = new Date()
  // Compute "today" in IST (Asia/Kolkata) so it matches the admin's date picker
  const todayStr = istToday()

  const rows = await db.query.dailyOffers.findMany({
    where: and(
      eq(dailyOffers.isActive, true),
      or(isNull(dailyOffers.validUntil), gt(dailyOffers.validUntil, now)),
      // Show offers for today OR offers with no specific date
      or(isNull(dailyOffers.offerDate), eq(dailyOffers.offerDate, todayStr))
    ),
    orderBy: [asc(dailyOffers.sortOrder), asc(dailyOffers.name)],
  })

  return hydrateDailyOffers(rows)
}

/**
 * Cached view of today's offers, shared by the home page and the public API.
 *
 * Offers change only when an admin edits them, so the result is cached under
 * DAILY_OFFERS_CACHE_TAG and the admin write handlers revalidate that tag for
 * an immediate refresh. The IST date is part of the cache key, so the entry
 * rolls over on its own at midnight instead of serving yesterday's offers. The
 * revalidate window bounds how long a passed `validUntil` can go unnoticed.
 */
export function getCachedDailyOffers(): Promise<DailyOfferDTO[]> {
  return unstable_cache(listActiveDailyOffersDTO, [DAILY_OFFERS_CACHE_TAG, istToday()], {
    tags: [DAILY_OFFERS_CACHE_TAG],
    revalidate: 300,
  })()
}
