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
    <div className="bg-glass-dark p-8 rounded-2xl shadow-2xl backdrop-blur-xl border-border-accent">
      <h2 className="text-3xl font-bold text-foreground mb-1 tracking-tighter">Welcome Back</h2>
      <p className="text-foreground-muted text-sm mb-6">Login to your octane account</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-foreground-subtle font-black mb-1.5 ml-1">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-background-elevated/50 border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-primary transition-all placeholder:text-foreground-subtle"
            placeholder="rider@highoctane.in"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest text-foreground-subtle font-black mb-1.5 ml-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-background-elevated/50 border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-primary transition-all placeholder:text-foreground-subtle"
            placeholder="••••••••"
          />
        </div>

        <div className="flex items-center justify-end text-xs pt-1">
          <Link href="#" className="text-foreground-subtle hover:text-primary transition-colors text-xs font-medium">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black py-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg shadow-primary/20 tracking-widest text-xs"
        >
          {isLoading ? "VROOM VROOM..." : "SIGN IN"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-foreground-muted">
        New to the track?{" "}
        <Link href="/register" className="text-primary font-bold hover:underline transition-all">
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
