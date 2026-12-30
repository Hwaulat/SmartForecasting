import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Footer pagination — persis pola app asli (§5.4 design-system.md):
// "Rows per page [n] · a–b of total" kiri, « ‹ [halaman] › » kanan,
// halaman aktif lingkaran penuh brand blue.
export function TablePagination({
  page,
  pageCount,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: {
  page: number
  pageCount: number
  pageSize: number
  total: number
  onPageChange: (p: number) => void
  onPageSizeChange?: (n: number) => void
}) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.max(0, page - 3) + 5
  )

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-3 text-xs text-muted-foreground sm:flex-row">
      <div className="flex items-center gap-2">
        <span>Rows per page</span>
        <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange?.(Number(v))}>
          <SelectTrigger className="h-8 w-[68px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 50].map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>
          {start}–{end} of {total}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <PagerButton onClick={() => onPageChange(1)} disabled={page === 1}>
          <ChevronsLeft className="size-3.5" />
        </PagerButton>
        <PagerButton onClick={() => onPageChange(page - 1)} disabled={page === 1}>
          <ChevronLeft className="size-3.5" />
        </PagerButton>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn(
              "flex size-7 items-center justify-center rounded-full text-xs font-medium transition-colors",
              p === page ? "bg-brand text-white" : "text-muted-foreground hover:bg-accent"
            )}
          >
            {p}
          </button>
        ))}
        <PagerButton onClick={() => onPageChange(page + 1)} disabled={page === pageCount}>
          <ChevronRight className="size-3.5" />
        </PagerButton>
        <PagerButton onClick={() => onPageChange(pageCount)} disabled={page === pageCount}>
          <ChevronsRight className="size-3.5" />
        </PagerButton>
      </div>
    </div>
  )
}

function PagerButton({
  children,
  disabled,
  onClick,
}: {
  children: React.ReactNode
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  )
}
