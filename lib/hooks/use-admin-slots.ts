import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { toast } from "sonner"

export function useAdminSlots(activityId: string, startDate: string, endDate: string) {
  return useQuery({
    queryKey: ["admin-slots", activityId, startDate, endDate],
    queryFn: async () => {
      const res = await api.get(`/api/admin/slots?activityId=${activityId}&startDate=${startDate}&endDate=${endDate}`)
      return res as any
    },
    enabled: !!activityId && !!startDate && !!endDate,
  })
}

export function useBlockSlot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { timeSlotId: string; blockedDate: string; reason: string }) => 
      api.post("/api/admin/slots/block", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-slots"] })
      toast.success("Slot blocked")
    },
    onError: (e: any) => toast.error(e.message || "Failed to block slot"),
  })
}

export function useUnblockSlot() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (blockId: string) => 
      api.delete(`/api/admin/slots/block/${blockId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-slots"] })
      toast.success("Slot unblocked")
    },
    onError: (e: any) => toast.error(e.message || "Failed to unblock slot"),
  })
}
