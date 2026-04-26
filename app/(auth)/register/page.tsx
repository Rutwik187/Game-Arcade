"use client"

import React, { useState, Suspense } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/hooks/use-auth"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "@/lib/auth-client"

function RegisterForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { register } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") ?? "/"

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    await signIn.social({
      provider: "google",
      callbackURL: redirect
    })
    setIsLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const { error } = await register({ name, email, password })
    setIsLoading(false)
    if (!error) router.push(redirect)
  }

  return (
    <div className="bg-glass-dark p-8 rounded-2xl shadow-2xl backdrop-blur-xl border-border-accent">
      <h2 className="text-3xl font-bold text-foreground mb-1 tracking-tighter">Join the Club</h2>
      <p className="text-foreground-muted text-sm mb-6">Create an account for faster bookings and exclusive perks.</p>
      
      <button
        type="button"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
        className="w-full bg-white hover:bg-gray-100 text-black font-black py-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mb-6 shadow-lg flex items-center justify-center gap-3 tracking-widest text-xs border border-gray-200"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        SIGN IN WITH GOOGLE
      </button>

      <div className="flex items-center mb-6">
        <div className="flex-1 border-t border-border/40"></div>
        <span className="px-4 text-[10px] text-foreground-subtle font-black uppercase tracking-widest">OR CONTINUE WITH EMAIL</span>
        <div className="flex-1 border-t border-border/40"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-foreground-subtle font-black mb-1.5 ml-1">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-background-elevated/50 border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-primary transition-all placeholder:text-foreground-subtle"
            placeholder="Arya Stark"
          />
        </div>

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
          <p className="text-[10px] text-foreground-subtle mt-1 pr-1 font-medium italic">Min 8 chars required.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black py-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-lg shadow-primary/20 tracking-widest text-xs"
        >
          {isLoading ? "STARTING ENGINES..." : "JOIN NOW"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-foreground-muted">
        Already a member?{" "}
        <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-primary font-bold hover:underline transition-all">
          Sign In
        </Link>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-white">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  )
}
