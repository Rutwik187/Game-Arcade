import React from "react"
import Image from "next/image"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background bg-gradient-to-b from-[hsl(207_60%_92%)] via-[hsl(207_50%_95%)] to-[hsl(207_60%_96%)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px]" />
      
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
