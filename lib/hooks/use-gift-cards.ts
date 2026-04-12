import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"
import type { PurchaseGiftCardInput } from "@/lib/validations/gift-card"

// ─── TYPES ───────────────────────────────────────────────────────────────────
export interface GiftCard {
  id: string;
  code: string;
  originalAmount: string;
  remainingAmount: string;
  purchasePrice: string;
  bonusAmount: string;
  recipientEmail: string;
  recipientName: string;
  status: 'active' | 'depleted' | 'expired' | 'cancelled';
  expiresAt: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
}

export interface PurchaseResponse {
  order: {
    id: string;
    amount: number;
    currency: string;
  };
  giftCard: GiftCard;
}

export interface VerifyResponse {
  verified: boolean;
  giftCard: GiftCard;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ─── USER GIFT CARDS ─────────────────────────────────────────────────────────
export function useUserGiftCards() {
  return useQuery({
    queryKey: queryKeys.userGiftCards(),
    queryFn:  () => api.get("/api/user/gift-cards") as Promise<GiftCard[]>,
  })
}

// ─── ADMIN GIFT CARDS LIST ───────────────────────────────────────────────────
export function useAdminGiftCards(filters: Record<string, unknown> = {}) {
  return useQuery({
    queryKey:  queryKeys.adminGiftCards(filters),
    queryFn:   async (): Promise<PaginatedResponse<GiftCard>> => 
      api.get("/api/admin/gift-cards", { params: filters }) as any,
    staleTime: 60 * 1000,
  })
}

// ─── VALIDATE GIFT CARD ──────────────────────────────────────────────────────
export function useValidateGiftCard() {
  return useMutation({
    mutationFn: async ({ code, amount }: { code: string; amount?: number }): Promise<{ valid: boolean; remainingAmount: string; message?: string }> =>
      api.post("/api/gift-cards/validate", { code, amount }) as any,
  })
}

// ─── PURCHASE GIFT CARD (RAZORPAY) ──────────────────────────────────────────
export function usePurchaseGiftCard() {
  return useMutation({
    mutationFn: async (data: PurchaseGiftCardInput): Promise<PurchaseResponse> => 
      api.post("/api/gift-cards/purchase", data) as any,
    onError: (e: Error) => toast.error(e.message),
  })
}

// ─── VERIFY GIFT CARD PAYMENT ────────────────────────────────────────────────
export function useVerifyGiftCardPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { 
      giftCardId: string; 
      razorpayOrderId: string; 
      razorpayPaymentId: string; 
      razorpaySignature: string 
    }): Promise<VerifyResponse> => api.post("/api/gift-cards/verify-payment", data) as any,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminGiftCards({}) })
      toast.success("Payment verified! Gift card is now active.")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

// ─── REDEEM GIFT CARD ────────────────────────────────────────────────────────
export function useRedeemGiftCard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { code: string; bookingId: string; amount: number }) => 
      api.post("/api/gift-cards/redeem", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminGiftCards({}) })
      toast.success("Gift card applied successfully!")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

// ─── ADMIN & CUSTOMER BONUS CONFIGS ─────────────────────────────────────────
export function useGiftCardBonusConfigs() {
  return useQuery({
    queryKey: ['public-gc-configs'], // Use public key
    queryFn: () => api.get("/api/gift-cards/configs") as Promise<any[]>,
  })
}

export function useSaveGiftCardConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.post("/api/admin/gift-cards/configs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-gc-configs'] })
      queryClient.invalidateQueries({ queryKey: ['public-gc-configs'] })
      toast.success("Settings saved successfully!")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteGiftCardConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/admin/gift-cards/configs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-gc-configs'] })
      queryClient.invalidateQueries({ queryKey: ['public-gc-configs'] })
      toast.success("Tier deleted!")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

