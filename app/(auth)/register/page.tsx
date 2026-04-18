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
    <div className="bg-[#111111] border border-white/10 p-8 rounded-2xl shadow-2xl backdrop-blur-sm">
      <h2 className="text-2xl font-bold text-white mb-2">Join the Club</h2>
      <p className="text-[#A0A0A0] text-sm mb-6">Create an account for faster bookings and exclusive perks.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-bold mb-1.5 ml-1">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
            placeholder="Arya Stark"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-bold mb-1.5 ml-1">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
            placeholder="rider@highoctane.in"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-bold mb-1.5 ml-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#FF3D00] transition-colors"
            placeholder="••••••••"
          />
          <p className="text-[10px] text-[#555] mt-1 pr-1">Min 8 chars, 1 uppercase, 1 lowercase & 1 number.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:brightness-110 text-white font-bold py-3 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-[0_8px_20px_hsl(var(--primary)/0.3)]"
        >
          {isLoading ? "STARTING ENGINES..." : "JOIN NOW"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-[#A0A0A0]">
        Already a member?{" "}
        <Link href="/login" className="text-primary font-bold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  )
}
