import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import type { ComboDTO } from "@/lib/combo-server"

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
