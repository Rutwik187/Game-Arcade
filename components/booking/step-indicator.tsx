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
    <div className="relative w-full max-w-2xl mx-auto mb-12 mt-8">
      {/* Background Progress Bar */}
      <div className="absolute top-4 left-0 w-full h-[2px] bg-border/20 -z-10" />
      
      {/* Active Progress Bar */}
      <div 
        className="absolute top-4 left-0 h-[2px] bg-primary -z-10 transition-all duration-500 ease-in-out" 
        style={{ width: `${progressPercent}%` }} 
      />

      <div className="flex justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;
          const isUpcoming = currentStep < stepNumber;

          return (
            <div key={step} className="flex flex-col items-center gap-2">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: isCompleted ? "hsl(var(--primary))" : isActive ? "transparent" : "hsl(var(--background-secondary))",
                  borderColor: isCompleted || isActive ? "hsl(var(--primary))" : "hsl(var(--border) / 0.2)",
                  color: isCompleted ? "hsl(var(--primary-foreground))" : isActive ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                }}
                className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center font-stat text-sm font-bold z-10 transition-colors duration-300 bg-background"
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNumber}
              </motion.div>
              <span 
                className={cn(
                  "font-display text-xs uppercase tracking-widest whitespace-nowrap hidden sm:block",
                  isActive ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"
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
