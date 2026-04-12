import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-sm border px-2.5 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        default:   "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        pending:   "border-warning/40 bg-warning/10 text-warning",
        confirmed: "border-success/40 bg-success/10 text-success",
        used:      "border-secondary/40 bg-secondary/10 text-secondary",
        cancelled: "border-destructive/40 bg-destructive/10 text-destructive",
        secondary: "border-secondary/40 bg-secondary/10 text-secondary hover:bg-secondary/20",
        outline:   "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
