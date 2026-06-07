import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import type { ComboDTO } from "@/lib/combo-server"
import { toast } from "sonner"

export function useActivities(options?: { all?: boolean }) {
  return useQuery({
    queryKey: queryKeys.activities(options?.all),
    queryFn:  () => api.get("/api/activities", { params: { all: options?.all } }) as Promise<any[]>,
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { id: string; isActive: boolean }) =>
      api.patch("/api/admin/activities", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] })
      toast.success("Activity status updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}


export function useActivity(slug: string) {
  return useQuery({
    queryKey: queryKeys.activity(slug),
    // Returns the full activity object: { id, name, gamePricing: [...], ... }
    queryFn:  () => api.get(`/api/activities/${slug}`) as Promise<any>,
    staleTime: 5 * 60 * 1000,
    enabled:  !!slug,
  })
}

export function useCombos() {
  return useQuery({
    queryKey: queryKeys.combos(),
    queryFn: () => api.get("/api/combos") as Promise<ComboDTO[]>,
    staleTime: 5 * 60 * 1000,
  })
}
