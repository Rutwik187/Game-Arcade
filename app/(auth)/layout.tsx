import React from "react"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#FF3D00]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#FF3D00]/5 rounded-full blur-[120px]" />
      
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 italic">
            HIGH <span className="text-[#FF3D00]">OCTANE</span>
          </h1>
          <p className="text-[#A0A0A0] text-sm uppercase tracking-widest font-medium">
            Adventure Park & Racing
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
