import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import type { DailyOfferDTO } from "@/lib/daily-offer-server"
import type { ComboBundleLine } from "@/lib/combo-spec"
import { toast } from "sonner"

export type AdminDailyOfferRow = DailyOfferDTO & {
  isActive: boolean
  validUntil: string | null
  bundleSpec: string
}

// ── Queries ───────────────────────────────────────────────────────────────────

export function useAdminDailyOffers() {
  return useQuery({
    queryKey: queryKeys.adminDailyOffers(),
    queryFn: () => api.get("/api/admin/daily-offers") as Promise<AdminDailyOfferRow[]>,
  })
}

/** Public hook — used on the homepage. */
export function useDailyOffers() {
  return useQuery({
    queryKey: queryKeys.dailyOffers(),
    queryFn: () => api.get("/api/daily-offers") as Promise<DailyOfferDTO[]>,
    staleTime: 2 * 60 * 1000,
  })
}

// ── Create ────────────────────────────────────────────────────────────────────

export interface CreateDailyOfferInput {
  name: string
  tagline?: string
  description: string
  image?: string | null
  bundleSpec: ComboBundleLine[]
  discountedPrice: number
  offerDate?: string | null
  isActive?: boolean
  validUntil?: string | null
  sortOrder?: number
}

export function useCreateDailyOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateDailyOfferInput) =>
      api.post("/api/admin/daily-offers", data) as Promise<AdminDailyOfferRow>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDailyOffers() })
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyOffers() })
      toast.success("Offer created")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ── Update ────────────────────────────────────────────────────────────────────

export interface UpdateDailyOfferInput {
  id: string
  name?: string
  tagline?: string
  description?: string
  image?: string | null
  bundleSpec?: ComboBundleLine[]
  discountedPrice?: number
  offerDate?: string | null
  isActive?: boolean
  validUntil?: string | null
  sortOrder?: number
}

export function useUpdateDailyOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: UpdateDailyOfferInput) =>
      api.patch(`/api/admin/daily-offers/${id}`, data) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDailyOffers() })
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyOffers() })
      toast.success("Offer updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ── Status toggle ─────────────────────────────────────────────────────────────

export function useUpdateDailyOfferStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/api/admin/daily-offers/${id}`, { isActive }) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDailyOffers() })
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyOffers() })
      toast.success("Offer status updated")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

// ── Delete ────────────────────────────────────────────────────────────────────

export function useDeleteDailyOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api.delete(`/api/admin/daily-offers/${id}`) as Promise<any>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDailyOffers() })
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyOffers() })
      toast.success("Offer deleted")
    },
    onError: (err: Error) => toast.error(err.message),
  })
}
