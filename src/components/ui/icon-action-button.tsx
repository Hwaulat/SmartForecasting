import * as React from "react"
import { cn } from "@/lib/utils"

// Ikon aksi per-baris tabel — persis pola app asli (§5.4 design-system.md):
// ghost, border abu, 38x38, radius 10px, ikon abu netral.
function IconActionButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex size-[38px] items-center justify-center rounded-[10px] border border-[#d1d5dc] text-[#99a1af] transition-colors hover:bg-accent hover:text-foreground",
        "dark:border-white/15",
        className
      )}
      {...props}
    />
  )
}

export { IconActionButton }
