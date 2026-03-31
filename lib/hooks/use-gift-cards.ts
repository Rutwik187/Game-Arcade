import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"

export function useAdminGiftCards(filters: any = {}) {
  return useQuery({
    queryKey:  queryKeys.adminGiftCards(filters),
    queryFn:   () => api.get("/api/admin/gift-cards", { params: filters }),
    staleTime: 60 * 1000,
  })
}

export function useValidateGiftCard() {
  return useMutation({
    mutationFn: ({ code, amount }: { code: string; amount?: number }) =>
      api.post("/api/gift-cards/validate", { code, amount }),
  })
}

export function usePurchaseGiftCard() {
  return useMutation({
    mutationFn: (data: any) => api.post("/api/gift-cards", data),
    onSuccess:  () => toast.success("Gift card sent! Recipient will receive an email shortly."),
    onError:    (e: Error) => toast.error(e.message),
  })
}
