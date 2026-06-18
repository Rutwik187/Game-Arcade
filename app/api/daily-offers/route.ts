import { apiSuccess, apiError } from "@/lib/api-response"
import { listActiveDailyOffersDTO } from "@/lib/daily-offer-server"

export async function GET() {
  try {
    const data = await listActiveDailyOffersDTO()
    return apiSuccess(data)
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
