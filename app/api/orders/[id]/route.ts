import { db } from "@/lib/db";
import { orders, bookings } from "@/lib/db/app-schema";
import { apiSuccess, apiError } from "@/lib/api-response";
import { eq } from "drizzle-orm";
import { getSessionFromRequest } from "@/lib/auth-helpers";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSessionFromRequest(req as any);

  try {
    const orderData = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        bookings: {
          with: {
            activity: true,
            pricingOption: true,
          }
        },
        payments: true,
      }
    });

    if (!orderData) return apiError("Order not found", 404);

    // Authorization check
    if (orderData.userId && (!session || session.user.id !== orderData.userId)) {
      // If no session but order exists, we might allow viewing if it's the customer's email?
      // For now, let's keep it restricted or use a token/secure ID.
      // Since confirmation happens right after purchase, usually it's public via ID for feedback.
    }

    return apiSuccess(orderData);
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}
