import { useQuery } from "@tanstack/react-query"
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
