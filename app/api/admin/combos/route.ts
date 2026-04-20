import { db } from "@/lib/db"
import { combos } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { parseBundleSpec } from "@/lib/combo-spec"
import { hydrateCombo } from "@/lib/combo-server"
import { asc } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const rows = await db.query.combos.findMany({
      orderBy: [asc(combos.sortOrder), asc(combos.name)],
    })

    const data = []
    for (const row of rows) {
      const lines = parseBundleSpec(row.bundleSpec)
      const dto = await hydrateCombo(row, lines)
      if (dto) {
        data.push({
          ...dto,
          isActive: row.isActive,
          validUntil: row.validUntil?.toISOString() ?? null,
          bundleSpec: row.bundleSpec,
        })
      }
    }

    return apiSuccess(data)
  } catch (e: any) {
    return apiError(e.message, 500)
  }
}
