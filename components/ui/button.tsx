import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center font-body font-semibold uppercase tracking-widest transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 gap-2",
  {
    variants: {
      variant: {
        default:     "bg-primary text-primary-foreground hover:brightness-110 hover:scale-[1.02] active:scale-[0.98]",
        destructive: "bg-destructive text-destructive-foreground hover:brightness-110",
        outline:     "border border-border bg-transparent text-foreground hover:border-primary hover:text-primary",
        ghost:       "text-foreground hover:bg-background-elevated hover:text-primary",
        secondary:   "bg-secondary text-secondary-foreground hover:brightness-110",
        link:        "text-primary underline-offset-4 hover:underline",
        glow:        "bg-primary text-primary-foreground animate-pulse-glow hover:brightness-110",
        cta:         "bg-primary text-primary-foreground rounded-none rounded-r-sm hover:brightness-110 hover:scale-[1.02]",
      },
      size: {
        default: "h-10 px-6 py-2 text-sm",
        sm:      "h-8 px-4 text-xs",
        lg:      "h-12 px-8 text-base",
        xl:      "h-14 px-10 text-lg",
        icon:    "h-10 w-10",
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
