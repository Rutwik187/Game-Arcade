import { db } from "@/lib/db"
import { activities, combos, gamePricing } from "@/lib/db/app-schema"
import { and, asc, eq, gt, isNull, or, inArray } from "drizzle-orm"
import { parseBundleSpec, type ComboBundleLine } from "@/lib/combo-spec"

export type ComboActivitySummary = {
  id: string
  slug: string
  name: string
  image: string | null
  type: string
}

export type ComboLineDTO = {
  activity: ComboActivitySummary
  packageLabel: string
  catalogUnitPrice: string
  quantity: number | null
  pricingType: string
}

export type ComboDTO = {
  id: string
  name: string
  description: string
  originalPrice: string
  discountedPrice: string
  discountPercent: number
  sortOrder: number | null
  lines: ComboLineDTO[]
  summaryLines: string[]
}

export async function loadComboById(comboId: string) {
  return db.query.combos.findFirst({
    where: eq(combos.id, comboId),
  })
}

/** Catalog weight per line for one person (matches cart / order semantics for these packages). */
export function catalogLineWeightPerPerson(pricingType: string, unitPrice: number): number {
  if (["per_person", "per_laps", "per_minutes", "per_package"].includes(pricingType)) {
    return unitPrice
  }
  return unitPrice
}

export async function hydrateCombo(
  row: typeof combos.$inferSelect,
  lines: ComboBundleLine[]
): Promise<ComboDTO | null> {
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

  const lineDTOs: ComboLineDTO[] = []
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
    description: row.description,
    originalPrice: String(row.originalPrice),
    discountedPrice: String(row.discountedPrice),
    discountPercent: row.discountPercent,
    sortOrder: row.sortOrder,
    lines: lineDTOs,
    summaryLines,
  }
}

export async function listActiveCombosDTO(): Promise<ComboDTO[]> {
  const now = new Date()
  const rows = await db.query.combos.findMany({
    where: and(
      eq(combos.isActive, true),
      or(isNull(combos.validUntil), gt(combos.validUntil, now))
    ),
    orderBy: [asc(combos.sortOrder), asc(combos.name)],
  })

  const out: ComboDTO[] = []
  for (const row of rows) {
    const lines = parseBundleSpec(row.bundleSpec)
    const dto = await hydrateCombo(row, lines)
    if (dto) out.push(dto)
  }
  return out
}

/** Allocate total cents across lines by weight; returns cents per line (same order as weights). */
export function allocateProportionalCents(totalCents: number, weights: number[]): number[] {
  const n = weights.length
  if (n === 0) return []
  const W = weights.reduce((a, b) => a + b, 0)
  if (W <= 0) return weights.map(() => Math.floor(totalCents / n))

  const raw = weights.map((w) => (totalCents * w) / W)
  const floors = raw.map((x) => Math.floor(x))
  const out = [...floors]
  let diff = totalCents - out.reduce((a, b) => a + b, 0)
  let i = out.length - 1
  while (diff > 0 && out.length > 0) {
    out[i] += 1
    diff -= 1
    i = (i - 1 + out.length) % out.length
  }
  return out
}
