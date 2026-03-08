"use client";

import * as React from "react";
import { Zap, Gift, Copy } from "lucide-react";
import { motion, useMotionValue, useTransform } from "framer-motion";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PRESET_AMOUNTS = [1000, 2000, 5000, 10000];

export default function GiftCardsPage() {
  const [amount, setAmount] = React.useState<number>(5000);
  
  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [15, -15]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(nx);
    y.set(ny);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="min-h-screen bg-background relative py-20 px-6 overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[400px] bg-primary/10 rounded-full blur-[150px] mix-blend-screen pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left Col - 3D Card Preview */}
        <div 
          className="perspective-1000 flex justify-center items-center h-[400px]"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="w-full max-w-md aspect-[1.6/1] rounded-2xl bg-gradient-to-br from-background-elevated to-background-secondary border border-border/20 shadow-2xl relative p-8 flex flex-col justify-between"
          >
            {/* Card Graphic Detail */}
            <div className="absolute inset-0 bg-[url('/images/go-karting.jpg')] bg-cover bg-center opacity-10 mix-blend-overlay rounded-2xl" />
            <div className="absolute top-0 right-0 w-32 h-full bg-gradient-accent opacity-20 skew-x-12 translate-x-4 rounded-r-2xl" />

            <div className="flex justify-between items-start relative z-10" style={{ transform: "translateZ(30px)" }}>
              <div className="flex items-center gap-2 group w-fit">
                <Zap className="w-8 h-8 text-primary" />
                <span className="font-display text-2xl font-black text-foreground uppercase tracking-tight">
                  High Octane
                </span>
              </div>
              <Gift className="w-8 h-8 text-secondary" />
            </div>

            <div className="relative z-10" style={{ transform: "translateZ(40px)" }}>
              <p className="font-display text-sm uppercase tracking-widest text-muted-foreground mb-1">Gift Card Value</p>
              <h2 className="font-stat text-6xl font-bold text-foreground">₹{amount}</h2>
            </div>
          </motion.div>
        </div>

        {/* Right Col - Form */}
        <div className="space-y-8">
          <div>
            <h1 className="font-display font-black text-5xl md:text-6xl uppercase tracking-tighter text-foreground">
              Give The Gift<br />Of <span className="text-secondary">Adrenaline</span>
            </h1>
            <p className="font-body text-muted-foreground mt-4 max-w-md text-lg">
              Perfect for birthdays, celebrations, or just because. Treat someone to the ultimate high-speed experience.
            </p>
          </div>

          <div className="space-y-6 max-w-md">
            <div className="space-y-3">
              <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Select Amount</Label>
              <div className="grid grid-cols-4 gap-3">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(amt)}
                    className={cn(
                      "h-12 rounded-lg font-mono text-sm border transition-all",
                      amount === amt
                        ? "bg-primary/10 border-primary text-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
                        : "bg-background-elevated border-border/20 text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Custom Amount</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">₹</span>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  className="pl-8 h-12 font-mono text-lg bg-background-elevated"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/10">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Recipient Name</Label>
                  <Input placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Recipient Email</Label>
                  <Input type="email" placeholder="john@example.com" />
                </div>
              </div>
              <Button variant="glow" size="xl" className="w-full mt-4">
                PURCHASE GIFT CARD &rarr;
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
