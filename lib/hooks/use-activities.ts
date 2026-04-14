import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"
import { queryKeys } from "./query-keys"

export function useActivities() {
  return useQuery({
    queryKey: queryKeys.activities(),
    queryFn:  () => api.get("/api/activities") as Promise<any[]>,
    staleTime: 5 * 60 * 1000,
  })
}

export function useActivity(slug: string) {
  return useQuery({
    queryKey: queryKeys.activity(slug),
    // Returns the full activity object: { id, name, gamePricing: [...], ... }
    queryFn:  () => api.get(`/api/activities/${slug}`) as Promise<any>,
    staleTime: 5 * 60 * 1000,
    enabled:  !!slug,
  })
}
