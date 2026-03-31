import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"

export function usePricing(activityId: string) {
  return useQuery({
    queryKey: queryKeys.pricing(activityId),
    queryFn:  () => api.get("/api/admin/pricing", { params: { activityId } }),
    enabled:  !!activityId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useUpdatePricing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (updates: { id: string; pricePerPerson: number }[]) =>
      api.patch("/api/admin/pricing", { updates }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "pricing"] })
      qc.invalidateQueries({ queryKey: ["activities"] })   // Bust public cache
      toast.success("Pricing updated — live immediately.")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}
