import * as React from "react"
import { toast } from "sonner"
import { AlertTriangle, Factory, Send, Download, Check, CheckCheck, Pencil } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { IconActionButton } from "@/components/ui/icon-action-button"
import { TablePagination } from "@/components/ui/table-pagination"
import { stores } from "@/data/stores"
import { skus, skuByCode } from "@/data/skus"
import { getRecommendations } from "@/data/recommendations"
import { getProductionPlan } from "@/data/recommendations"

const ALL = "__all__"

function rowKey(storeCode: string, skuCode: string) {
  return `${storeCode}-${skuCode}`
}

export default function RekomendasiPage() {
  const [storeFilter, setStoreFilter] = React.useState(ALL)
  const [onlyUrgent, setOnlyUrgent] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  // State client-only: baris yang sudah disetujui, dan override qty manual.
  const [approved, setApproved] = React.useState<Set<string>>(new Set())
  const [overrides, setOverrides] = React.useState<Record<string, number>>({})
  const [editing, setEditing] = React.useState<{ key: string; storeCode: string; skuCode: string; value: number } | null>(null)
  const [editValue, setEditValue] = React.useState("")

  const recsBase = React.useMemo(() => getRecommendations(), [])
  const planBase = React.useMemo(() => getProductionPlan(), [])

  // Terapkan override qty manual ke rekomendasi dasar.
  const recs = recsBase.map((r) => {
    const key = rowKey(r.storeCode, r.skuCode)
    return key in overrides ? { ...r, rekomendasiKirim: overrides[key] } : r
  })

  // Rencana produksi ikut dihitung ulang dari rekomendasi yang sudah di-override.
  const plan = planBase.map((p) => {
    const totalKirim = recs.filter((r) => r.skuCode === p.skuCode).reduce((a, r) => a + r.rekomendasiKirim, 0)
    const buffer = Math.ceil(totalKirim * 0.05)
    return { ...p, totalKirim, buffer, totalProduksi: totalKirim + buffer }
  })

  const filtered = recs.filter((r) => {
    if (storeFilter !== ALL && r.storeCode !== storeFilter) return false
    if (onlyUrgent && !r.urgent) return false
    if (search) {
      const q = search.toLowerCase()
      const sku = skuByCode(r.skuCode)
      if (
        !r.storeCode.toLowerCase().includes(q) &&
        !r.skuCode.toLowerCase().includes(q) &&
        !(sku?.productName.toLowerCase().includes(q))
      )
        return false
    }
    return true
  })

  React.useEffect(() => {
    setPage(1)
  }, [storeFilter, onlyUrgent, search, pageSize])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const totalKirim = filtered.reduce((a, r) => a + r.rekomendasiKirim, 0)
  const urgentCount = filtered.filter((r) => r.urgent).length
  const approvedCount = filtered.filter((r) => approved.has(rowKey(r.storeCode, r.skuCode))).length

  function approveRow(storeCode: string, skuCode: string) {
    const key = rowKey(storeCode, skuCode)
    setApproved((prev) => new Set(prev).add(key))
    toast.success(`Rekomendasi ${storeCode} · ${skuCode} disetujui.`)
  }

  function approveAllNormal() {
    const normalRows = filtered.filter((r) => !r.urgent)
    setApproved((prev) => {
      const next = new Set(prev)
      for (const r of normalRows) next.add(rowKey(r.storeCode, r.skuCode))
      return next
    })
    toast.success(`${normalRows.length} baris status Aman disetujui sekaligus.`)
  }

  function openEdit(storeCode: string, skuCode: string, value: number) {
    setEditing({ key: rowKey(storeCode, skuCode), storeCode, skuCode, value })
    setEditValue(String(value))
  }

  function saveEdit() {
    if (!editing) return
    const n = Number(editValue)
    if (!Number.isFinite(n) || n < 0) {
      toast.error("Qty harus berupa angka ≥ 0.")
      return
    }
    setOverrides((prev) => ({ ...prev, [editing.key]: n }))
    toast.success(`Qty kirim ${editing.storeCode} · ${editing.skuCode} diubah menjadi ${n}.`)
    setEditing(null)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Total Rekomendasi Kirim</p>
            <p className="mt-1 text-2xl font-bold">{totalKirim.toLocaleString("id-ID")} unit</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Baris Berstatus Urgent</p>
            <p className="mt-1 text-2xl font-bold text-warning">{urgentCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Sudah Disetujui</p>
            <p className="mt-1 text-2xl font-bold text-success">
              {approvedCount} <span className="text-sm font-normal text-muted-foreground">/ {filtered.length}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Send className="size-4 text-brand" />
              Rekomendasi Kirim per Toko &amp; SKU
            </CardTitle>
            <CardDescription>
              Rekomendasi kirim = forecast hari ini − sisa stok layak jual. Baris urgent ditandai merah.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="accent-orange"
              size="sm"
              onClick={() => alert("Download Report — belum tersedia di prototype ini.")}
            >
              <Download className="size-3.5" /> Download Report
            </Button>
            <Button variant="secondary" size="sm" onClick={approveAllNormal}>
              <CheckCheck className="size-3.5" /> Setujui Semua yang Normal
            </Button>
            <Input
              placeholder="Cari toko / SKU / produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-48"
            />
            <Select value={storeFilter} onValueChange={setStoreFilter}>
              <SelectTrigger className="h-9 w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value={ALL}>Semua Toko</SelectItem>
                {stores.map((s) => (
                  <SelectItem key={s.code} value={s.code}>
                    {s.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              onClick={() => setOnlyUrgent((v) => !v)}
              className={
                "flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors " +
                (onlyUrgent
                  ? "border-warning bg-warning/10 text-warning"
                  : "border-border text-muted-foreground hover:bg-accent")
              }
            >
              <AlertTriangle className="size-3.5" />
              Hanya Urgent
            </button>
          </div>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Toko</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead className="text-right">Forecast Hari Ini</TableHead>
                  <TableHead className="text-right">Sisa Stok Layak Jual</TableHead>
                  <TableHead className="text-right">% Sisa</TableHead>
                  <TableHead className="text-right">Rekomendasi Kirim</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Persetujuan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((r) => {
                  const sku = skuByCode(r.skuCode)
                  const key = rowKey(r.storeCode, r.skuCode)
                  const isApproved = approved.has(key)
                  const isOverridden = key in overrides
                  return (
                    <TableRow key={key}>
                      <TableCell>
                        <div className="flex gap-1.5">
                          <IconActionButton
                            title="Setujui"
                            disabled={isApproved}
                            className={isApproved ? "border-success/40 text-success" : undefined}
                            onClick={() => approveRow(r.storeCode, r.skuCode)}
                          >
                            <Check className="size-4" />
                          </IconActionButton>
                          <IconActionButton
                            title="Edit qty kirim"
                            onClick={() => openEdit(r.storeCode, r.skuCode, r.rekomendasiKirim)}
                          >
                            <Pencil className="size-4" />
                          </IconActionButton>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{r.storeCode}</TableCell>
                      <TableCell>{r.skuCode}</TableCell>
                      <TableCell className="text-muted-foreground">{sku?.productName}</TableCell>
                      <TableCell className="text-right">{r.forecastToday}</TableCell>
                      <TableCell className="text-right">{r.sisaStok}</TableCell>
                      <TableCell className="text-right">{Math.round(r.sisaStokPct * 100)}%</TableCell>
                      <TableCell className="text-right font-semibold">
                        {r.rekomendasiKirim}
                        {isOverridden && (
                          <span className="ml-1 text-[10px] font-normal text-brand">(diubah)</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {r.urgent ? (
                          <Badge variant="red">Urgent</Badge>
                        ) : (
                          <Badge variant="green">Aman</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {isApproved ? (
                          <Badge variant="blue">Disetujui</Badge>
                        ) : (
                          <Badge variant="gray">Menunggu</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            page={page}
            pageCount={pageCount}
            pageSize={pageSize}
            total={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Factory className="size-4 text-brand" />
            Rencana Produksi per SKU
          </CardTitle>
          <CardDescription>
            Produksi = total rekomendasi kirim (semua toko, mengikuti qty yang sudah diubah manual) + buffer 5%.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Total Kirim</TableHead>
                <TableHead className="text-right">Buffer 5%</TableHead>
                <TableHead className="text-right">Total Produksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.map((p) => {
                const sku = skus.find((s) => s.code === p.skuCode)
                return (
                  <TableRow key={p.skuCode}>
                    <TableCell className="font-medium">{p.skuCode}</TableCell>
                    <TableCell className="text-muted-foreground">{sku?.productName}</TableCell>
                    <TableCell className="text-right">{p.totalKirim.toLocaleString("id-ID")}</TableCell>
                    <TableCell className="text-right">{p.buffer.toLocaleString("id-ID")}</TableCell>
                    <TableCell className="text-right font-semibold text-brand">
                      {p.totalProduksi.toLocaleString("id-ID")}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Qty Rekomendasi Kirim</DialogTitle>
            <DialogDescription>
              {editing?.storeCode} · {editing?.skuCode} — ubah angka rekomendasi kirim secara manual.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="edit-qty">Qty Kirim</Label>
            <Input
              id="edit-qty"
              type="number"
              min={0}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button variant="brand" onClick={saveEdit}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
