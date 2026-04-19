import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center font-body font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 gap-2.5 rounded-none",
  {
    variants: {
      variant: {
        default:     "bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:brightness-110",
        outline:     "border-2 border-primary/20 bg-transparent text-primary hover:bg-primary/5 hover:border-primary/40",
        ghost:       "text-foreground hover:bg-primary/5 hover:text-primary",
        secondary:   "bg-secondary text-secondary-foreground shadow-sm hover:brightness-110",
        link:        "text-primary underline-offset-4 hover:underline font-medium",
        glow:        "bg-primary text-primary-foreground animate-pulse-glow hover:brightness-110 shadow-[0_0_20px_hsl(var(--primary)/0.3)]",
        cta:         "bg-primary text-white font-display text-lg hover:brightness-110 transition-all h-20 px-12 shadow-xl shadow-primary/20",
      },
      size: {
        default: "h-12 px-8 text-[14px]",
        sm:      "h-9 px-4 text-xs",
        lg:      "h-14 px-10 text-base",
        icon:    "h-10 w-10",
        xl:      "h-20 px-14 text-xl font-bold tracking-tight",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
