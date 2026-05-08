import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { queryKeys } from "./query-keys";
import { toast } from "sonner";
import type { CreateOrderInput } from "@/lib/validations/order";

export interface OrderItem {
  id: string;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: string;
  subtotal: string;
  couponDiscount: string;
  giftCardDiscount: string;
  status: string;
  createdAt: string;
  bookings: Array<{
    id: string;
    bookingCode: string;
    bookingDate: string;
    playerCount: number;
    qrData: string;
    activity: { name: string };
    pricingOption: { label: string };
    status: string;
  }>;
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateOrderInput): Promise<{ orderId: string, totalAmount: number, paymentAmount: number }> => 
      api.post("/api/orders", data) as any,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userBookings() });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useOrder(id: string) {
  return useQuery<OrderItem>({
    queryKey: queryKeys.order(id),
    queryFn: () => api.get(`/api/orders/${id}`) as Promise<any>,
    enabled: !!id,
  });
}
