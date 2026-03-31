import { db } from "@/lib/db"
import { slotBlocks } from "@/lib/db/app-schema"
import { apiSuccess, apiError } from "@/lib/api-response"
import { requireApiAdmin } from "@/lib/auth-helpers"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
  const { session, error } = await requireApiAdmin(req as any)
  if (error) return error

  try {
    const data = await req.json()
    const [block] = await db.insert(slotBlocks).values({
      ...data,
      blockedBy: session!.user.id,
    }).returning()
    return apiSuccess(block)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
