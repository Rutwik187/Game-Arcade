import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"

export function useDashboard() {
  return useQuery({
    queryKey:        queryKeys.dashboard(),
    queryFn:         () => api.get("/api/admin/dashboard"),
    staleTime:       60 * 1000,   // 1 minute
    refetchInterval: 5 * 60 * 1000,
  })
}
