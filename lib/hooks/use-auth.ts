import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"

export const useAuth = () => {
    const login = async (data: any) => {
        const { error } = await authClient.signIn.email(data)
        if (error) {
            toast.error(error.message)
            return { error }
        }
        toast.success("Welcome back!")
        return { error: null }
    }

    const register = async (data: any) => {
        const { error } = await authClient.signUp.email(data)
        if (error) {
            toast.error(error.message)
            return { error }
        }
        toast.success("Account created successfully!")
        return { error: null }
    }

    const logout = async () => {
        await authClient.signOut()
        window.location.href = "/"
    }

    return { login, register, logout }
}
