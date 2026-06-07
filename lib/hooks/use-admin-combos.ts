import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import type { ComboDTO } from "@/lib/combo-server"
import { toast } from "sonner"

export type AdminComboRow = ComboDTO & {
  isActive: boolean
  validUntil: string | null
  bundleSpec: string
}

export function useAdminCombos() {
  return useQuery({
    queryKey: queryKeys.adminCombos(),
    queryFn: () => api.get("/api/admin/combos") as Promise<AdminComboRow[]>,
  })
}

export function useUpdateComboPrice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, discountedPrice }: { id: string; discountedPrice: number }) =>
      api.patch(`/api/admin/combos/${id}`, { discountedPrice }) as Promise<{
        id: string
        discountedPrice: string
        discountPercent: number
      }>,
    onSuccess: () => {
      // Refresh both admin list and public customer-facing combos
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
    },
  })
}

export function useUpdateComboStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/api/admin/combos/${id}`, { isActive }) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
      toast.success("Combo status updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

