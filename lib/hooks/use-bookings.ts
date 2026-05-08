import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"
import type { CreateBookingInput } from "@/lib/validations/booking"

// ─── Booking Type (mirrors API response shape) ───────────────────────────────
interface BookingItem {
  id: string
  bookingCode: string
  status: string
  paymentStatus: string
  bookingDate: string
  playerCount: number
  qrData: string
  totalAmount: string
  customerName: string
  customerEmail: string
  customerPhone: string
  pricingOption: { label: string }
  [key: string]: unknown
}

// ─── CREATE BOOKING ──────────────────────────────────────────────────────────
export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateBookingInput): Promise<{ id?: string; bookingId?: string } & Record<string, any>> => 
      api.post("/api/bookings", data) as any,
    onSuccess: () => {
      // Invalidate pricing options if needed (optional, or just invalidate activities)
      queryClient.invalidateQueries({ queryKey: queryKeys.activities() })
      // Also refresh user bookings list if on the bookings page
      queryClient.invalidateQueries({ queryKey: queryKeys.userBookings() })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

// ─── GET SINGLE BOOKING ──────────────────────────────────────────────────────
export function useBooking(id: string) {
  return useQuery<BookingItem>({
    queryKey: queryKeys.booking(id),
    queryFn:  () => api.get(`/api/bookings/${id}`) as Promise<any>,
    enabled:  !!id,
  })
}

// ─── GET USER BOOKINGS LIST ──────────────────────────────────────────────────
export function useUserBookings() {
  return useQuery<BookingItem[]>({
    queryKey: queryKeys.userBookings(),
    queryFn:  () => api.get("/api/bookings") as Promise<any>,
  })
}

// ─── CANCEL BOOKING (with optimistic update) ─────────────────────────────────
export function useCancelBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bookingId: string) =>
      api.post(`/api/bookings/${bookingId}/cancel`),

    onMutate: async (bookingId) => {
      // 1. Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: queryKeys.userBookings() })

      // 2. Snapshot current data for rollback
      const previousBookings = queryClient.getQueryData(queryKeys.userBookings())

      // 3. Optimistically update the booking status to "cancelled"
      queryClient.setQueryData(queryKeys.userBookings(), (old: BookingItem[] | undefined) => {
        if (!Array.isArray(old)) return old
        return old.map((b) =>
          b.id === bookingId
            ? { ...b, status: "cancelled", cancelledAt: new Date().toISOString() }
            : b
        )
      })

      return { previousBookings }
    },

    onError: (err: Error, _bookingId, context) => {
      // Roll back to the snapshot on failure
      if (context?.previousBookings) {
        queryClient.setQueryData(queryKeys.userBookings(), context.previousBookings)
      }
      toast.error(err.message || "Failed to cancel booking")
    },

    onSuccess: () => {
      toast.success("Booking cancelled successfully.")
    },

    onSettled: () => {
      // Always refetch after error or success to ensure server state is in sync
      queryClient.invalidateQueries({ queryKey: queryKeys.userBookings() })
    },
  })
}
