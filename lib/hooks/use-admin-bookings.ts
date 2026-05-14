import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"

// ─── Types ───────────────────────────────────────────────────────────────────
interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export type AdminBookingsFilters = {
  status?: string
  paymentStatus?: string
  date?: string
  activityId?: string
  search?: string
  page?: number
  limit?: number
}

interface AdminBookingItem {
  id: string
  bookingCode: string
  status: string
  customerName: string
  customerEmail: string
  bookingDate: string
  playerCount: number
  totalAmount: string
  activity: { name: string }
  pricingOption?: { label: string }
  confirmedBy?: string
  confirmedAt?: string
  cancelledAt?: string
  cancelReason?: string
  usedAt?: string
  order?: {
    couponCode: string | null
    couponDiscount: string | null
  }
  [key: string]: unknown
}

// ─── ADMIN BOOKINGS LIST ─────────────────────────────────────────────────────
export function useAdminBookings(filters: AdminBookingsFilters = {}) {
  return useQuery({
    queryKey:  queryKeys.adminBookings(filters as Record<string, unknown>),
    queryFn:   async (): Promise<PaginatedResponse<AdminBookingItem>> => 
      api.get("/api/admin/bookings", { params: filters }) as any,
    staleTime: 30 * 1000,
  })
}

// ─── UPDATE BOOKING STATUS (with optimistic update) ──────────────────────────
export function useUpdateBookingStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status, cancelReason }: { id: string; status: string; cancelReason?: string }) =>
      api.patch(`/api/bookings/${id}/status`, { status, cancelReason }),

    onMutate: async ({ id, status, cancelReason }) => {
      // 1. Cancel outgoing refetches for all admin booking queries
      await queryClient.cancelQueries({ queryKey: ["admin", "bookings"] })

      // 2. Snapshot ALL matching admin booking queries for rollback
      //    (there may be multiple queries with different filters in the cache)
      const previousQueries = queryClient.getQueriesData<AdminBookingItem[]>({
        queryKey: ["admin", "bookings"],
      })

      // 3. Optimistically update the booking in every cached query
      queryClient.setQueriesData<AdminBookingItem[]>(
        { queryKey: ["admin", "bookings"] },
        (old) => {
          if (!Array.isArray(old)) return old
          return old.map((b) =>
            b.id === id
              ? {
                  ...b,
                  status,
                  ...(status === "confirmed" && { confirmedAt: new Date().toISOString() }),
                  ...(status === "cancelled" && {
                    cancelledAt: new Date().toISOString(),
                    cancelReason: cancelReason ?? "Cancelled by admin",
                  }),
                  ...(status === "used" && { usedAt: new Date().toISOString() }),
                }
              : b
          )
        }
      )

      return { previousQueries }
    },

    onError: (err: Error, _vars, context) => {
      // Roll back every cached query to its snapshot
      if (context?.previousQueries) {
        for (const [key, data] of context.previousQueries) {
          queryClient.setQueryData(key, data)
        }
      }
      toast.error(err.message || "Failed to update status")
    },

    onSuccess: () => {
      toast.success("Booking status updated")
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard() })
    },
  })
}
