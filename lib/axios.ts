import axios from "axios"
import { env } from "./env"

export const api = axios.create({
  baseURL:         env.NEXT_PUBLIC_APP_URL,
  headers:         { "Content-Type": "application/json" },
  withCredentials: true,   // Required — better-auth uses HTTP-only session cookie
})

// Unwrap the { success, data } envelope automatically
api.interceptors.response.use(
  (response) => {
    // Better Auth responses might not have the { success, data } envelope
    if (response.data && response.data.data !== undefined) {
      return response.data.data
    }
    return response.data
  },
  (error) => {
    const message = error.response?.data?.error ?? error.message
    return Promise.reject(new Error(message))
  }
)
