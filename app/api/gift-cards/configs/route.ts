import { db } from "@/lib/db"
import { giftCardBonusConfigs } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { eq, desc } from "drizzle-orm"

export async function GET() {
  try {
    const data = await db.query.giftCardBonusConfigs.findMany({
      where: eq(giftCardBonusConfigs.isActive, true),
      orderBy: [desc(giftCardBonusConfigs.payAmount)]
    })
    return apiSuccess(data)
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
