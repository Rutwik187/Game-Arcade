import { db } from "@/lib/db"
import { slotBlocks } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    await db.delete(slotBlocks).where(eq(slotBlocks.id, id))
    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
