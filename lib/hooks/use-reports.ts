import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"

export function useReports(params: { type: "daily" | "activity"; from?: string; to?: string }) {
  return useQuery({
    queryKey:  queryKeys.reports(params),
    queryFn:   () => api.get("/api/admin/reports", { params }),
    staleTime: 5 * 60 * 1000,
    enabled:   !!params.type,
  })
}
