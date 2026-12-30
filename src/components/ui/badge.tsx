import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  // Pola pill persis badge status app asli (§5.5 design-system.md): rounded-full,
  // h-5, padding 0 10px, border 1px 20% opacity warna senada, tanpa shadow.
  "inline-flex items-center justify-center gap-1 rounded-full border h-5 px-2.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive/10 text-destructive",
        outline: "text-foreground border-border",
        success: "border-transparent bg-success/10 text-success",
        warning: "border-transparent bg-warning/10 text-warning",
        brand: "border-transparent bg-brand/10 text-brand",
        // Dua-nada persis dari capture: blue/red/cyan/purple/amber/green,
        // masing-masing bg-[var(--badge-*-bg)] + text-[var(--badge-*-text)].
        blue: "bg-[var(--badge-blue-bg)] text-[var(--badge-blue-text)] border-[var(--badge-blue-text)]/20",
        red: "bg-[var(--badge-red-bg)] text-[var(--badge-red-text)] border-[var(--badge-red-text)]/20",
        cyan: "bg-[var(--badge-cyan-bg)] text-[var(--badge-cyan-text)] border-[var(--badge-cyan-text)]/20",
        purple: "bg-[var(--badge-purple-bg)] text-[var(--badge-purple-text)] border-[var(--badge-purple-text)]/20",
        amber: "bg-[var(--badge-amber-bg)] text-[var(--badge-amber-text)] border-[var(--badge-amber-text)]/20",
        green: "bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] border-[var(--badge-green-text)]/20",
        gray: "bg-[var(--badge-gray-bg)] text-[var(--badge-gray-text)] border-[var(--badge-gray-text)]/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
