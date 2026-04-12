import { db } from "@/lib/db"
import { giftCardBonusConfigs } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const { id } = await params;
    await db.delete(giftCardBonusConfigs).where(eq(giftCardBonusConfigs.id, id))
    return apiSuccess({ deleted: true })
  } catch (err: any) {
    return apiError(err.message, 500)
  }
}
