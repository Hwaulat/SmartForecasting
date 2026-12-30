import * as React from "react"
import { toast } from "sonner"
import {
  Camera,
  MapPin,
  ChevronDown,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  Plus,
  Trash2,
  MessageSquareText,
  Copy,
} from "lucide-react"
import { MobileShell } from "@/components/layout/MobileShell"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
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
import { skus, skuByCode } from "@/data/skus"
import { distanceMeters } from "@/lib/geofence"
import { seededRandomFor } from "@/data/random"

type ExpQty = { exp1: string; exp2: string }
type SkuRow = {
  id: string
  skuCode: string
  stokAwal: ExpQty
  terjual: ExpQty
  sisaStock: ExpQty
  retur: ExpQty
}

function formatDDMM(d: Date) {
  return `${d.getDate()}/${d.getMonth() + 1}`
}

function expDatesFor(skuCode: string) {
  const r = seededRandomFor(`${skuCode}-exp`)
  const base = new Date("2026-04-17")
  const d1 = new Date(base)
  d1.setDate(d1.getDate() + Math.floor(r() * 2)) // 0-1 hari lagi
  const d2 = new Date(base)
  d2.setDate(d2.getDate() + 2 + Math.floor(r() * 2)) // 2-3 hari lagi (masa simpan 3 hari)
  return [formatDDMM(d1), formatDDMM(d2)]
}

const emptyQty = (): ExpQty => ({ exp1: "", exp2: "" })

function newRow(skuCode: string): SkuRow {
  return {
    id: crypto.randomUUID(),
    skuCode,
    stokAwal: emptyQty(),
    terjual: emptyQty(),
    sisaStock: emptyQty(),
    retur: emptyQty(),
  }
}

type GpsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; lat: number; lng: number; distanceM: number }
  | { status: "rejected"; lat: number; lng: number; distanceM: number }

export default function FormSPGPage() {
  const { user } = useAuth()
  const [outletCode, setOutletCode] = React.useState(user?.storeCode ?? stores[0].code)
  const [shift, setShift] = React.useState<"awal" | "akhir">("awal")
  const [rows, setRows] = React.useState<SkuRow[]>(() => skus.map((s) => newRow(s.code)))
  const [expanded, setExpanded] = React.useState<string | null>(rows[0]?.id ?? null)
  const [addSkuCode, setAddSkuCode] = React.useState("")
  const [photoName, setPhotoName] = React.useState<string | null>(null)
  const [gps, setGps] = React.useState<GpsState>({ status: "idle" })
  const [submitting, setSubmitting] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(false)

  const outlet = stores.find((s) => s.code === outletCode)!
  const availableToAdd = skus.filter((s) => !rows.some((r) => r.skuCode === s.code))

  function updateField(rowId: string, field: keyof Omit<SkuRow, "id" | "skuCode">, which: keyof ExpQty, value: string) {
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, [field]: { ...r[field], [which]: value } } : r))
    )
  }

  function addSkuRow() {
    if (!addSkuCode) {
      toast.error("Pilih SKU yang akan ditambahkan.")
      return
    }
    const row = newRow(addSkuCode)
    setRows((prev) => [...prev, row])
    setExpanded(row.id)
    setAddSkuCode("")
  }

  function removeRow(rowId: string) {
    setRows((prev) => prev.filter((r) => r.id !== rowId))
    toast.success("Baris SKU dihapus dari laporan.")
  }

  function simulateGps(withinRadius: boolean) {
    setGps({ status: "loading" })
    window.setTimeout(() => {
      if (withinRadius) {
        const lat = outlet.lat + (Math.random() - 0.5) * 0.0004
        const lng = outlet.lng + (Math.random() - 0.5) * 0.0004
        const d = distanceMeters(lat, lng, outlet.lat, outlet.lng)
        setGps({ status: "ok", lat, lng, distanceM: Math.round(d) })
      } else {
        // contoh: lokasi jauh di luar radius toko (demo kasus ditolak)
        const lat = outlet.lat + 0.02
        const lng = outlet.lng + 0.02
        const d = distanceMeters(lat, lng, outlet.lat, outlet.lng)
        setGps({ status: "rejected", lat, lng, distanceM: Math.round(d) })
        toast.error(
          `Input ditolak: lokasi ${(d / 1000).toFixed(2)} km di luar radius ${outlet.radiusM} m toko ${outlet.code}.`
        )
      }
    }, 700)
  }

  function useSamplePhoto() {
    setPhotoName("contoh-rak-foodhall.jpg")
    toast.success("Foto contoh dipakai (demo).")
  }

  function waMessage() {
    const lines: string[] = []
    lines.push(`*LAPORAN STOK SPG*`)
    lines.push(`Outlet: ${outlet.code} - ${outlet.name}`)
    lines.push(`Shift: ${shift === "awal" ? "Awal" : "Akhir"}`)
    lines.push(`Tanggal: 17/4/2026`)
    lines.push("")
    for (const row of rows) {
      const sku = skuByCode(row.skuCode)
      const [exp1, exp2] = expDatesFor(row.skuCode)
      lines.push(`*${sku?.productName} (${row.skuCode})*`)
      lines.push(`  Stok Awal: ${row.stokAwal.exp1 || 0}/${row.stokAwal.exp2 || 0} (exp ${exp1}/${exp2})`)
      lines.push(`  Terjual: ${row.terjual.exp1 || 0}/${row.terjual.exp2 || 0}`)
      lines.push(`  Sisa Stock: ${row.sisaStock.exp1 || 0}/${row.sisaStock.exp2 || 0}`)
      lines.push(`  Return: ${row.retur.exp1 || 0}/${row.retur.exp2 || 0}`)
    }
    lines.push("")
    lines.push(`Foto: ${photoName ?? "(belum ada)"}`)
    lines.push(
      gps.status === "ok"
        ? `GPS: OK (${gps.distanceM} m dari toko)`
        : `GPS: belum terverifikasi`
    )
    return lines.join("\n")
  }

  function copyPreview() {
    navigator.clipboard?.writeText(waMessage())
    toast.success("Teks laporan disalin ke clipboard.")
  }

  function handleSubmit() {
    if (rows.length === 0) {
      toast.error("Tambahkan minimal 1 SKU sebelum submit.")
      return
    }
    if (!photoName) {
      toast.error("Foto wajib dilampirkan sebelum submit.")
      return
    }
    if (gps.status !== "ok") {
      toast.error(
        gps.status === "rejected"
          ? "Submit dibatalkan: lokasi GPS di luar radius toko."
          : "Ambil lokasi GPS terlebih dahulu."
      )
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      toast.success(`Laporan stok outlet ${outlet.code} (shift ${shift === "awal" ? "Awal" : "Akhir"}) berhasil dikirim.`)
    }, 600)
  }

  return (
    <MobileShell title="Form Input SPG" subtitle={user?.name}>
      <div className="space-y-1.5">
        <Label>Nama Outlet</Label>
        <Select value={outletCode} onValueChange={setOutletCode}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {stores.map((s) => (
              <SelectItem key={s.code} value={s.code}>
                {s.code} — {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Shift</Label>
        <Select value={shift} onValueChange={(v) => setShift(v as "awal" | "akhir")}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="awal">Awal</SelectItem>
            <SelectItem value="akhir">Akhir</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="mb-0">Lokasi GPS (otomatis)</Label>
          {gps.status === "ok" && <Badge variant="green">Dalam radius</Badge>}
          {gps.status === "rejected" && <Badge variant="red">Di luar radius</Badge>}
        </div>
        <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
          {gps.status === "idle" && (
            <p className="text-muted-foreground">
              Lokasi belum diambil. Tekan tombol di bawah untuk mengambil GPS otomatis.
            </p>
          )}
          {gps.status === "loading" && (
            <p className="flex items-center gap-1.5 text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" /> Mengambil lokasi...
            </p>
          )}
          {gps.status === "ok" && (
            <p className="text-success">
              Terverifikasi — {gps.distanceM} m dari {outlet.name} (radius izin {outlet.radiusM} m).
            </p>
          )}
          {gps.status === "rejected" && (
            <p className="text-destructive">
              Ditolak — {(gps.distanceM / 1000).toFixed(2)} km dari {outlet.name}, melebihi radius izin{" "}
              {outlet.radiusM} m. Dekatkan diri ke lokasi outlet lalu ambil ulang GPS.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => simulateGps(true)}>
            <MapPin className="size-3.5" /> Ambil GPS
          </Button>
          <Button variant="outline" size="icon" title="Muat ulang lokasi" onClick={() => simulateGps(true)}>
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-destructive/30 text-destructive hover:bg-destructive/5"
          onClick={() => simulateGps(false)}
        >
          Demo: di luar radius
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Foto Kondisi Rak (wajib)</Label>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 py-5 text-sm text-muted-foreground hover:bg-muted/50">
          <Camera className="size-4" />
          {photoName ? (
            <span className="text-foreground">{photoName}</span>
          ) : (
            <span>Ambil / unggah foto</span>
          )}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "foto-rak.jpg")}
          />
        </label>
        <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={useSamplePhoto}>
          <ImageIcon className="size-3.5" /> Demo: pakai foto contoh
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Input Stok per SKU</Label>
        <div className="space-y-2">
          {rows.map((row) => {
            const sku = skuByCode(row.skuCode)!
            const [exp1, exp2] = expDatesFor(row.skuCode)
            const isOpen = expanded === row.id
            const filled =
              row.stokAwal.exp1 !== "" ||
              row.stokAwal.exp2 !== "" ||
              row.terjual.exp1 !== "" ||
              row.terjual.exp2 !== ""
            return (
              <div key={row.id} className="rounded-lg border border-border">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : row.id)}
                    className="flex flex-1 items-center justify-between px-3 py-2.5 text-left"
                  >
                    <div>
                      <p className="text-sm font-medium">{sku.productName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {sku.code} · exp {exp1} &amp; {exp2}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {filled && <CheckCircle2 className="size-3.5 text-success" />}
                      <ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    className="px-3 py-2.5 text-muted-foreground hover:text-destructive"
                    title="Hapus baris SKU"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {isOpen && (
                  <div className="space-y-2 border-t border-border p-3">
                    <ExpGrid exp1={exp1} exp2={exp2} />
                    <MetricRow
                      label="Stok Awal"
                      value={row.stokAwal}
                      onChange={(w, v) => updateField(row.id, "stokAwal", w, v)}
                    />
                    <MetricRow
                      label="Terjual"
                      value={row.terjual}
                      onChange={(w, v) => updateField(row.id, "terjual", w, v)}
                    />
                    <MetricRow
                      label="Sisa Stock"
                      value={row.sisaStock}
                      onChange={(w, v) => updateField(row.id, "sisaStock", w, v)}
                    />
                    <MetricRow
                      label="Return"
                      value={row.retur}
                      onChange={(w, v) => updateField(row.id, "retur", w, v)}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {availableToAdd.length > 0 && (
          <div className="flex gap-2 pt-1">
            <Select value={addSkuCode} onValueChange={setAddSkuCode}>
              <SelectTrigger className="h-9 flex-1">
                <SelectValue placeholder="Pilih SKU..." />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {availableToAdd.map((s) => (
                  <SelectItem key={s.code} value={s.code}>
                    {s.code} — {s.productName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="secondary" size="sm" onClick={addSkuRow}>
              <Plus className="size-3.5" /> Tambah SKU
            </Button>
          </div>
        )}
      </div>

      <Button variant="outline" size="lg" className="w-full" onClick={() => setPreviewOpen(true)}>
        <MessageSquareText className="size-4" /> Preview Format WhatsApp
      </Button>

      <Button variant="brand" size="lg" className="w-full" onClick={handleSubmit} disabled={submitting}>
        {submitting ? "Mengirim..." : "Kirim Laporan"}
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

function ExpGrid({ exp1, exp2 }: { exp1: string; exp2: string }) {
  return (
    <div className="grid grid-cols-[1fr_72px_72px] gap-2 text-[11px] font-medium text-muted-foreground">
      <span />
      <span className="text-center">Exp {exp1}</span>
      <span className="text-center">Exp {exp2}</span>
    </div>
  )
}

function MetricRow({
  label,
  value,
  onChange,
}: {
  label: string
  value: ExpQty
  onChange: (which: keyof ExpQty, v: string) => void
}) {
  return (
    <div className="grid grid-cols-[1fr_72px_72px] items-center gap-2">
      <span className="text-xs">{label}</span>
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        className="h-9 px-2 text-center"
        value={value.exp1}
        onChange={(e) => onChange("exp1", e.target.value)}
      />
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        className="h-9 px-2 text-center"
        value={value.exp2}
        onChange={(e) => onChange("exp2", e.target.value)}
      />
    </div>
  )
}
