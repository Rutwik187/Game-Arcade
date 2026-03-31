import { useMutation } from "@tanstack/react-query"
import { api } from "@/lib/axios"

export function useValidateCoupon() {
  return useMutation({
    mutationFn: ({ code, orderAmount }: { code: string; orderAmount: number }) =>
      api.post("/api/coupons/validate", { code, orderAmount }),
  })
}
