import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import type { ComboDTO } from "@/lib/combo-server"
import type { ComboBundleLine } from "@/lib/combo-spec"
import { toast } from "sonner"

export type AdminComboRow = ComboDTO & {
  isActive: boolean
  validUntil: string | null
  bundleSpec: string
}

// ── Queries ───────────────────────────────────────────────────────────────────

export function useAdminCombos() {
  return useQuery({
    queryKey: queryKeys.adminCombos(),
    queryFn: () => api.get("/api/admin/combos") as Promise<AdminComboRow[]>,
  })
}

// ── Create ────────────────────────────────────────────────────────────────────

export interface CreateComboInput {
  name: string
  description: string
  bundleSpec: ComboBundleLine[]
  discountedPrice: number
  isActive?: boolean
  validUntil?: string | null
  sortOrder?: number
}

export function useCreateCombo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateComboInput) =>
      api.post("/api/admin/combos", data) as Promise<AdminComboRow>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
      toast.success("Combo created")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ── Update (full patch) ───────────────────────────────────────────────────────

export interface UpdateComboInput {
  id: string
  name?: string
  description?: string
  bundleSpec?: ComboBundleLine[]
  discountedPrice?: number
  isActive?: boolean
  validUntil?: string | null
  sortOrder?: number
}

export function useUpdateCombo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: UpdateComboInput) =>
      api.patch(`/api/admin/combos/${id}`, data) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
      toast.success("Combo updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ── Quick price update (kept for inline editing) ──────────────────────────────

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
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
    },
  })
}

// ── Quick status toggle ───────────────────────────────────────────────────────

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

// ── Delete (soft-delete) ──────────────────────────────────────────────────────

export function useDeleteCombo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api.delete(`/api/admin/combos/${id}`) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCombos() })
      queryClient.invalidateQueries({ queryKey: queryKeys.combos() })
      toast.success("Combo deleted")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}
