import * as React from "react"
import { toast } from "sonner"
import { Plus, Trash2, MapPin, ScanLine, MessageSquareText, Copy, ArrowRightCircle } from "lucide-react"
import { MobileShell } from "@/components/layout/MobileShell"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/context/AuthContext"
import { stores } from "@/data/stores"
import { skus } from "@/data/skus"

type LineItem = {
  id: string
  outletCode: string
  skuShortCode: string
  qty: number
}

export default function FormCheckerPage() {
  const { user } = useAuth()
  const [outletCode, setOutletCode] = React.useState(user?.storeCode ?? stores[0].code)
  const [skuShortCode, setSkuShortCode] = React.useState(skus[0].shortCode)
  const [qty, setQty] = React.useState("")
  const [items, setItems] = React.useState<LineItem[]>([])
  const [gpsOk, setGpsOk] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(false)

  function addItem() {
    const q = Number(qty)
    if (!q || q <= 0) {
      toast.error("Qty harus diisi dan lebih dari 0.")
      return
    }
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), outletCode, skuShortCode, qty: q },
    ])
    setQty("")
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function waMessage() {
    const lines = [`*VERIFIKASI STOK CHECKER*`, `Outlet: ${outletCode}`, ``]
    for (const it of items) {
      lines.push(`${it.outletCode} ${it.skuShortCode} = ${it.qty}`)
    }
    lines.push("")
    lines.push(gpsOk ? "GPS: terverifikasi dalam radius" : "GPS: belum diambil")
    return lines.join("\n")
  }

  function copyPreview() {
    navigator.clipboard?.writeText(waMessage())
    toast.success("Teks verifikasi disalin ke clipboard.")
  }

  function nextOutlet() {
    const idx = stores.findIndex((s) => s.code === outletCode)
    const next = stores[(idx + 1) % stores.length]
    setOutletCode(next.code)
    toast.message(`Lanjut ke outlet berikutnya: ${next.code} — ${next.name}`)
  }

  function handleSubmit() {
    if (items.length === 0) {
      toast.error("Tambahkan minimal 1 baris verifikasi outlet = SKU = qty.")
      return
    }
    if (!gpsOk) {
      toast.error("Ambil lokasi GPS terlebih dahulu sebelum submit.")
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      toast.success(`${items.length} verifikasi stok berhasil dikirim.`)
      setItems([])
      setGpsOk(false)
      nextOutlet()
    }, 600)
  }

  return (
    <MobileShell title="Form Verifikasi Checker" subtitle={user?.name}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="mb-0">Lokasi GPS (otomatis)</Label>
          {gpsOk && <Badge variant="green">Terverifikasi</Badge>}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => {
            setGpsOk(true)
            toast.success("Lokasi GPS terverifikasi dalam radius toko.")
          }}
        >
          <MapPin className="size-3.5" /> Ambil Lokasi GPS
        </Button>
      </div>

      <div className="space-y-3 rounded-lg border border-border p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <ScanLine className="size-3.5" /> Tambah Baris Verifikasi
        </p>
        <div className="space-y-1.5">
          <Label className="text-xs">Outlet</Label>
          <Select value={outletCode} onValueChange={setOutletCode}>
            <SelectTrigger className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {stores.map((s) => (
                <SelectItem key={s.code} value={s.code}>
                  {s.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-[1fr_90px] gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs">SKU</Label>
            <Select value={skuShortCode} onValueChange={setSkuShortCode}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {skus.map((s) => (
                  <SelectItem key={s.shortCode} value={s.shortCode}>
                    {s.shortCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Qty</Label>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              className="h-9"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>
        <Button variant="secondary" size="sm" className="w-full" onClick={addItem}>
          <Plus className="size-3.5" /> Tambah ke Daftar
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Daftar Verifikasi ({items.length})</Label>
        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
            Belum ada baris. Contoh format: AFPL KHB3 = 5
          </p>
        )}
        <div className="space-y-1.5">
          {items.map((it) => (
            <div
              key={it.id}
              className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
            >
              <span className="font-mono font-medium">
                {it.outletCode} {it.skuShortCode} = {it.qty}
              </span>
              <button onClick={() => removeItem(it.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Button variant="outline" size="lg" className="w-full" onClick={() => setPreviewOpen(true)}>
        <MessageSquareText className="size-4" /> Preview Format WhatsApp
      </Button>

      <Button variant="brand" size="lg" className="w-full" onClick={handleSubmit} disabled={submitting}>
        <ArrowRightCircle className="size-4" />
        {submitting ? "Mengirim..." : "Kirim & Lanjut Outlet Berikutnya"}
      </Button>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Preview Format WhatsApp</DialogTitle>
            <DialogDescription>Teks siap salin untuk dikirim lewat WhatsApp ke grup toko.</DialogDescription>
          </DialogHeader>
          <pre className="max-h-80 overflow-y-auto rounded-lg bg-muted/40 p-3 text-xs whitespace-pre-wrap">
            {waMessage()}
          </pre>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Tutup
            </Button>
            <Button variant="brand" onClick={copyPreview}>
              <Copy className="size-3.5" /> Salin Teks
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MobileShell>
  )
}
