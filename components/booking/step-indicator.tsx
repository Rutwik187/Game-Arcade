"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

export function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="relative w-full max-w-xl mx-auto mb-16 mt-8">
      {/* Background Track - aligned with circle centers (left/right 16px) */}
      <div className="absolute top-4 left-4 right-4 h-[1px] bg-secondary/10 -z-10" />
      
      {/* Active Track */}
      <div 
        className="absolute top-4 left-4 h-[1px] bg-secondary -z-10 transition-all duration-500 ease-in-out shadow-[0_0_8px_hsl(var(--secondary)/0.3)]" 
        style={{ width: `calc((100% - 32px) * ${progressPercent / 100})` }} 
      />

      <div className="flex justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;

          return (
            <div key={step} className="flex flex-col items-center gap-3">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: isCompleted ? "hsl(var(--secondary))" : isActive ? "hsl(var(--background))" : "hsl(var(--background))",
                  borderColor: isCompleted || isActive ? "hsl(var(--secondary))" : "hsl(var(--secondary) / 0.1)",
                  color: isCompleted ? "hsl(var(--secondary-foreground))" : isActive ? "hsl(var(--secondary))" : "hsl(var(--foreground-muted)/0.4)",
                }}
                className={cn(
                  "w-8 h-8 rounded-full border flex items-center justify-center font-display text-xs font-bold z-10 transition-colors duration-300 shadow-sm",
                  isActive && "shadow-[0_0_15px_hsl(var(--secondary)/0.2)]"
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNumber}
              </motion.div>
              <span 
                className={cn(
                  "font-display text-[10px] uppercase tracking-[0.15em] font-bold hidden sm:block",
                  isActive ? "text-secondary" : "text-foreground-muted/40"
                )}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
