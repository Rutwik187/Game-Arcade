import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"

export function useActivities() {
  return useQuery({
    queryKey: queryKeys.activities(),
    queryFn:  () => api.get("/api/activities"),
    staleTime: 5 * 60 * 1000,
  })
}

export function useActivity(slug: string) {
  return useQuery({
    queryKey: queryKeys.activity(slug),
    queryFn:  () => api.get(`/api/activities/${slug}`),
    staleTime: 5 * 60 * 1000,
    enabled:  !!slug,
  })
}
