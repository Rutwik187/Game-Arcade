import { db } from "@/lib/db"
import { activities } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"
import { z } from "zod"

const updateActivitySchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean(),
})

export async function PATCH(req: Request) {
  const { error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const body = await req.json()
    const result = updateActivitySchema.safeParse(body)
    if (!result.success) return apiError("Validation failed", 400, result.error.flatten())

    const { id, isActive } = result.data

    const [updatedActivity] = await db
      .update(activities)
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(activities.id, id))
      .returning()

    if (!updatedActivity) return apiError("Activity not found", 404)

    return apiSuccess(updatedActivity)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
