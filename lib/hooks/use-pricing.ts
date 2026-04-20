import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"
import { CreatePricingOptionInput, UpdatePricingOptionInput } from "@/lib/validations/pricing"

// ─── GET PRICING (ADMIN) ─────────────────────────────────────────────────────
export function usePricing(activityId: string) {
  return useQuery({
    queryKey: queryKeys.pricing(activityId),
    queryFn:  () => api.get("/api/admin/pricing", { params: { activityId } }),
    enabled:  !!activityId,
    staleTime: 2 * 60 * 1000,
  })
}

// ─── GET ACTIVITY PRICING (PUBLIC) ───────────────────────────────────────────
export function useActivityPricing(slug: string) {
  return useQuery({
    queryKey: queryKeys.activityPricing(slug),
    queryFn:  () => api.get(`/api/activities/${slug}/pricing`),
    enabled:  !!slug,
    staleTime: 5 * 60 * 1000,
  })
}

// ─── CREATE PRICING OPTION (ADMIN) ───────────────────────────────────────────
export function useCreatePricingOption() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePricingOptionInput) => api.post("/api/admin/pricing", data),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "pricing"] })
      queryClient.invalidateQueries({ queryKey: ["pricing"] })
      queryClient.invalidateQueries({ queryKey: ["activities"] })
      toast.success("Pricing option added")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ─── UPDATE PRICING OPTION (ADMIN) ───────────────────────────────────────────
export function useUpdatePricingOption() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpdatePricingOptionInput) => api.patch("/api/admin/pricing", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "pricing"] })
      queryClient.invalidateQueries({ queryKey: ["pricing"] })
      queryClient.invalidateQueries({ queryKey: ["activities"] })
      toast.success("Pricing updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ─── DELETE PRICING OPTION (ADMIN) ───────────────────────────────────────────
export function useDeletePricingOption() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/admin/pricing?id=${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "pricing"] })
      queryClient.invalidateQueries({ queryKey: ["pricing"] })
      queryClient.invalidateQueries({ queryKey: ["activities"] })
      toast.success("Pricing option deleted")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}
