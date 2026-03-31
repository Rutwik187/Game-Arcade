import { db } from "@/lib/db"
import { timeSlots } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const data = await req.json()
    const [updated] = await db.update(timeSlots).set(data).where(eq(timeSlots.id, id)).returning()
    return apiSuccess(updated)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    await db.delete(timeSlots).where(eq(timeSlots.id, id))
    return apiSuccess({ success: true })
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
