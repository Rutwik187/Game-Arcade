import { db } from "@/lib/db"
import { giftCardBonusConfigs } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq, desc } from "drizzle-orm"

export async function GET(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const configs = await db.query.giftCardBonusConfigs.findMany({
      orderBy: [desc(giftCardBonusConfigs.payAmount)]
    })
    return apiSuccess(configs)
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}

export async function POST(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const data = await req.json()
    
    // Simple upsert logic
    if (data.id) {
        const [updated] = await db.update(giftCardBonusConfigs)
            .set({
                payAmount: data.payAmount.toString(),
                bonusAmount: data.bonusAmount.toString(),
                label: data.label,
                gradient: data.gradient,
                isActive: data.isActive,
                updatedAt: new Date()
            })
            .where(eq(giftCardBonusConfigs.id, data.id))
            .returning()
        return apiSuccess(updated)
    } else {
        const [created] = await db.insert(giftCardBonusConfigs).values({
            payAmount: data.payAmount.toString(),
            bonusAmount: data.bonusAmount.toString(),
            label: data.label,
            gradient: data.gradient,
            isActive: data.isActive ?? true,
        }).returning()
        return apiSuccess(created)
    }
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
