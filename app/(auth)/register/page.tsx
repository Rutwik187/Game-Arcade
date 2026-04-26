"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/hooks/use-auth"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { register } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const { error } = await register({ name, email, password })
    setIsLoading(false)
    if (!error) router.push("/")
  }

  return (
    <div className="bg-glass-dark p-8 rounded-2xl shadow-2xl backdrop-blur-xl border-border-accent">
      <h2 className="text-3xl font-bold text-foreground mb-1 tracking-tighter">Join the Club</h2>
      <p className="text-foreground-muted text-sm mb-6">Create an account for faster bookings and exclusive perks.</p>
      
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
          <p className="text-[10px] text-foreground-subtle mt-1 pr-1 font-medium italic">Min 8 chars, 1 uppercase, 1 lowercase & 1 number.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black py-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg shadow-primary/20 tracking-widest text-xs"
        >
          {isLoading ? "STARTING ENGINES..." : "JOIN NOW"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-foreground-muted">
        Already a member?{" "}
        <Link href="/login" className="text-primary font-bold hover:underline transition-all">
          Sign In
        </Link>
      </div>
    </div>
  )
}
