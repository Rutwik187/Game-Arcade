"use client"

import React, { useState, Suspense } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/hooks/use-auth"
import { useRouter, useSearchParams } from "next/navigation"

function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") ?? "/"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const { error } = await login({ email, password })
    setIsLoading(false)
    if (!error) router.push(redirect)
  }

  return (
    <div className="bg-white/80 border border-white/40 p-8 rounded-2xl shadow-2xl backdrop-blur-xl">
      <h2 className="text-2xl font-bold text-foreground mb-6">Welcome Back</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-foreground-muted font-bold mb-1.5 ml-1">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-white border border-secondary/20 rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-secondary transition-colors"
            placeholder="rider@highoctane.in"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-foreground-muted font-bold mb-1.5 ml-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-white border border-secondary/20 rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-secondary transition-colors"
            placeholder="••••••••"
          />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <Link href="#" className="text-foreground-muted hover:text-secondary transition-colors text-xs">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:brightness-110 text-white font-bold py-3 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-[0_8px_20px_hsl(var(--primary)/0.3)]"
        >
          {isLoading ? "VROOM VROOM..." : "SIGN IN"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-foreground-muted">
        New to the track?{" "}
        <Link href="/register" className="text-secondary font-bold hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-white">Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
