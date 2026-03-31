import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"
import type { CreateBookingInput } from "@/lib/validations/booking"

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateBookingInput) => api.post("/api/bookings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availability"] })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: queryKeys.booking(id),
    queryFn:  () => api.get(`/api/bookings/${id}`),
    enabled:  !!id,
  })
}
export function useUserBookings() {
  return useQuery({
    queryKey: ["userBookings"],
    queryFn: () => api.get("/api/bookings"),
  })
}

export function useCancelBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bookingId: string) => api.post(`/api/bookings/${bookingId}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userBookings"] })
      toast.success("Booking cancelled successfully.")
    },
    onError: (e: Error) => toast.error(e.message || "Failed to cancel booking"),
  })
}
