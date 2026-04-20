import { apiSuccess, apiError } from "@/lib/api-response"
import { listActiveCombosDTO } from "@/lib/combo-server"

export async function GET() {
  try {
    const data = await listActiveCombosDTO()
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
