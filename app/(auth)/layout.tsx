import React from "react"
import Image from "next/image"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background relative flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 bg-gradient-hero pointer-events-none" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[120px] animate-pulse" />
      
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8 flex flex-col items-center">
          <Image 
            src="/logo.png" 
            alt="High Octane" 
            width={240} 
            height={60} 
            className="h-16 w-auto object-contain mb-4"
            priority
          />
          <p className="text-foreground-muted text-sm uppercase tracking-widest font-bold">
            Adventure Park & Racing
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
