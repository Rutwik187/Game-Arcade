import { useQuery } from "@tanstack/react-query"
import { authClient } from "@/lib/auth-client"

export function useUser() {
  const { data: session, isPending, error } = authClient.useSession()
  return {
    user:       session?.user || null,
    session:    session || null,
    isLoading:  isPending,
    isLoggedIn: !!session,
    isAdmin:    session?.user?.role === "admin" || session?.user?.role === "staff",
    error
  }
}
