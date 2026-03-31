import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"
import { toast } from "sonner"

export type AdminBookingsFilters = {
    status?: string
    date?: string
    activityId?: string
    search?: string
    page?: number
    limit?: number
}

export function useAdminBookings(filters: AdminBookingsFilters = {}) {
  return useQuery({
    queryKey:  queryKeys.adminBookings(filters as Record<string, unknown>),
    queryFn:   () => api.get("/api/admin/bookings", { params: filters }),
    staleTime: 30 * 1000,
  })
}
export function useUpdateBookingStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, cancelReason }: { id: string; status: string; cancelReason?: string }) => 
      api.patch(`/api/bookings/${id}/status`, { status, cancelReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBookings"] })
      toast.success("Booking status updated")
    },
    onError: (e: any) => toast.error(e.message || "Failed to update status"),
  })
}
