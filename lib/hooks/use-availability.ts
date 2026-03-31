import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"

export function useAvailability(activityId: string, date: string) {
  return useQuery({
    queryKey:        queryKeys.availability(activityId, date),
    queryFn:         () => api.get("/api/slots/availability", { params: { activityId, date } }),
    staleTime:       30 * 1000,
    refetchInterval: 60 * 1000,   // Refresh every 60s
    enabled:         !!activityId && !!date,
  })
}
