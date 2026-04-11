import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"
import type { PurchaseGiftCardInput } from "@/lib/validations/gift-card"

// ─── ADMIN GIFT CARDS LIST ───────────────────────────────────────────────────
export function useAdminGiftCards(filters: Record<string, unknown> = {}) {
  return useQuery({
    queryKey:  queryKeys.adminGiftCards(filters),
    queryFn:   () => api.get("/api/admin/gift-cards", { params: filters }),
    staleTime: 60 * 1000,
  })
}

// ─── VALIDATE GIFT CARD ──────────────────────────────────────────────────────
export function useValidateGiftCard() {
  return useMutation({
    mutationFn: ({ code, amount }: { code: string; amount?: number }) =>
      api.post("/api/gift-cards/validate", { code, amount }),
  })
}

// ─── PURCHASE GIFT CARD ──────────────────────────────────────────────────────
export function usePurchaseGiftCard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: PurchaseGiftCardInput) => api.post("/api/gift-cards", data),
    onSuccess:  () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminGiftCards({}) })
      toast.success("Gift card sent! Recipient will receive an email shortly.")
    },
    onError:    (e: Error) => toast.error(e.message),
  })
}
