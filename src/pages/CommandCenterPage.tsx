import * as React from "react"
import "./CommandCenterPage.css"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCheck,
  Download,
  Factory,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Truck,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TablePagination } from "@/components/ui/table-pagination"
import { stores } from "@/data/stores"
import { skus, skuByCode } from "@/data/skus"
import { getForecastDataset, rowFor, sisaStokLayakJual, WEEK_LABEL } from "@/data/forecast"

const ALL = "__all__"

type SimRecommendation = {
  storeCode: string
  storeName: string
  skuCode: string
  productName: string
  forecastToday: number
  sisaStok: number
  sisaStokPct: number
  rekomendasiKirim: number
  urgent: boolean
}

type SimProduction = {
  skuCode: string
  productName: string
  forecastToday: number
  sisaStok: number
  totalKirim: number
  buffer: number
  totalProduksi: number
  urgentStores: number
  returMingguan: number
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v)
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s
  }
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function CommandCenterPage() {
  const navigate = useNavigate()

  // Parameter simulasi What-If AI Command Center
  const [forecastAdjPct, setForecastAdjPct] = React.useState(0)
  const [bufferPct, setBufferPct] = React.useState(5)
  const [urgentThresholdPct, setUrgentThresholdPct] = React.useState(15)

  // Filter tabel prioritas kirim
  const [storeFilter, setStoreFilter] = React.useState(ALL)
  const [skuFilter, setSkuFilter] = React.useState(ALL)
  const [onlyUrgent, setOnlyUrgent] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [approved, setApproved] = React.useState<Set<string>>(new Set())

  const dataset = React.useMemo(() => getForecastDataset(), [])

  // Hitung rekomendasi & rencana produksi secara dinamis berdasarkan parameter simulasi
  const simRecs = React.useMemo<SimRecommendation[]>(() => {
    const mult = 1 + forecastAdjPct / 100
    const threshold = urgentThresholdPct / 100
    const result: SimRecommendation[] = []
    for (const s of stores) {
      for (const k of skus) {
        const row = rowFor(dataset.forecast, s.code, k.code)
        const baseForecast = row ? row.values[0] : 0
        const forecastToday = Math.max(0, Math.round(baseForecast * mult))
        const sisaStok = sisaStokLayakJual(s.code, k.code)
        const sisaStokPct = forecastToday > 0 ? sisaStok / forecastToday : 0
        const rekomendasiKirim = Math.max(0, forecastToday - sisaStok)
        result.push({
          storeCode: s.code,
          storeName: s.name,
          skuCode: k.code,
          productName: k.productName,
          forecastToday,
          sisaStok,
          sisaStokPct,
          rekomendasiKirim,
          urgent: sisaStokPct < threshold,
        })
      }
    }
    return result
  }, [dataset.forecast, forecastAdjPct, urgentThresholdPct])

  const simPlan = React.useMemo<SimProduction[]>(() => {
    return skus.map((k) => {
      const rows = simRecs.filter((r) => r.skuCode === k.code)
      const forecastToday = rows.reduce((a, r) => a + r.forecastToday, 0)
      const sisaStok = rows.reduce((a, r) => a + r.sisaStok, 0)
      const totalKirim = rows.reduce((a, r) => a + r.rekomendasiKirim, 0)
      const buffer = Math.ceil((totalKirim * bufferPct) / 100)
      const urgentStores = rows.filter((r) => r.urgent).length
      const returMingguan = dataset.retur
        .filter((r) => r.skuCode === k.code)
        .reduce((a, r) => a + r.grandTotal, 0)
      return {
        skuCode: k.code,
        productName: k.productName,
        forecastToday,
        sisaStok,
        totalKirim,
        buffer,
        totalProduksi: totalKirim + buffer,
        urgentStores,
        returMingguan,
      }
    })
  }, [simRecs, bufferPct, dataset.retur])

  const totalForecastToday = simRecs.reduce((a, r) => a + r.forecastToday, 0)
  const totalKirim = simRecs.reduce((a, r) => a + r.rekomendasiKirim, 0)
  const totalBuffer = simPlan.reduce((a, p) => a + p.buffer, 0)
  const totalProduksi = simPlan.reduce((a, p) => a + p.totalProduksi, 0)
  const urgentRows = simRecs.filter((r) => r.urgent)
  const urgentPct = simRecs.length > 0 ? Math.round((urgentRows.length / simRecs.length) * 100) : 0

  // Top toko & top SKU untuk insight AI
  const topStore = React.useMemo(() => {
    const grouped = stores.map((s) => {
      const rows = simRecs.filter((r) => r.storeCode === s.code)
      return {
        code: s.code,
        name: s.name,
        kirim: rows.reduce((a, r) => a + r.rekomendasiKirim, 0),
        urgent: rows.filter((r) => r.urgent).length,
      }
    })
    grouped.sort((a, b) => b.kirim - a.kirim)
    return grouped
  }, [simRecs])

  const topSku = React.useMemo(() => {
    return [...simPlan].sort((a, b) => b.totalProduksi - a.totalProduksi)
  }, [simPlan])

  const highestReturSku = React.useMemo(() => {
    return [...simPlan].sort((a, b) => b.returMingguan - a.returMingguan)[0]
  }, [simPlan])

  const filteredRecs = React.useMemo(() => {
    return simRecs
      .filter((r) => {
        if (storeFilter !== ALL && r.storeCode !== storeFilter) return false
        if (skuFilter !== ALL && r.skuCode !== skuFilter) return false
        if (onlyUrgent && !r.urgent) return false
        if (search) {
          const q = search.toLowerCase()
          if (
            !r.storeCode.toLowerCase().includes(q) &&
            !r.storeName.toLowerCase().includes(q) &&
            !r.skuCode.toLowerCase().includes(q) &&
            !r.productName.toLowerCase().includes(q)
          ) {
            return false
          }
        }
        return true
      })
      .sort((a, b) => {
        if (a.urgent !== b.urgent) return a.urgent ? -1 : 1
        return b.rekomendasiKirim - a.rekomendasiKirim
      })
  }, [simRecs, storeFilter, skuFilter, onlyUrgent, search])

  const pageCount = Math.max(1, Math.ceil(filteredRecs.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pagedRecs = filteredRecs.slice((safePage - 1) * pageSize, safePage * pageSize)

  function resetSimulation() {
    setForecastAdjPct(0)
    setBufferPct(5)
    setUrgentThresholdPct(15)
    toast.success("Parameter simulasi dikembalikan ke default.")
  }

  function approveRow(storeCode: string, skuCode: string) {
    const key = `${storeCode}-${skuCode}`
    setApproved((prev) => new Set(prev).add(key))
    toast.success(`Disetujui: ${storeCode} · ${skuCode}`)
  }

  function approveAllVisibleNormal() {
    const normal = filteredRecs.filter((r) => !r.urgent)
    setApproved((prev) => {
      const next = new Set(prev)
      for (const r of normal) next.add(`${r.storeCode}-${r.skuCode}`)
      return next
    })
    toast.success(`${normal.length} baris berstatus Aman disetujui.`)
  }

  const isSimulated = forecastAdjPct !== 0 || bufferPct !== 5 || urgentThresholdPct !== 15

  return (
    <div className="forecast-layout">
      {/* Header Banner */}
      <div className="forecast-banner rounded-2xl border border-border bg-card shadow-xs">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
              <Sparkles className="size-4" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">Smart Forecasting</h1>
            <Badge variant="blue">Forecast · Rekomendasi · Produksi</Badge>
            {isSimulated && <Badge variant="amber">Mode Simulasi Aktif</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">
            Pusat kendali &amp; simulasi berbasis data {WEEK_LABEL} untuk {stores.length} toko dan{" "}
            {skus.length} SKU.
          </p>
        </div>
        <div className="forecast-banner-actions">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/rekomendasi")}
          >
            Buka Halaman Rekomendasi <ArrowRight className="size-3.5" />
          </Button>
          <Button
            variant="brand"
            size="sm"
            onClick={() => {
              downloadCsv(
                "rencana-produksi-smart-forecasting.csv",
                ["Kode SKU", "Produk", "Forecast Hari Ini", "Sisa Stok", "Kebutuhan Kirim", `Buffer (${bufferPct}%)`, "Total Produksi", "Toko Urgent"],
                simPlan.map((p) => [
                  p.skuCode,
                  p.productName,
                  p.forecastToday,
                  p.sisaStok,
                  p.totalKirim,
                  p.buffer,
                  p.totalProduksi,
                  p.urgentStores,
                ])
              )
              toast.success("Rencana produksi berhasil diunduh (CSV).")
            }}
          >
            <Download className="size-3.5" /> Export Produksi CSV
          </Button>
        </div>
      </div>

      {/* What-If Simulation Controls */}
      <Card>
        <CardHeader className="forecast-section-header">
          <div className="forecast-section-actions">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 shrink-0 text-brand" />
              <CardTitle className="text-sm">Simulasi What-If Forecast &amp; Produksi</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetSimulation}
              disabled={!isSimulated}
              className="h-7 text-xs"
            >
              <RotateCcw className="size-3.5" /> Reset Default
            </Button>
          </div>
          <CardDescription>
            Geser parameter di bawah untuk menyimulasikan perubahan demand, buffer pabrik, atau ambang batas urgent secara real-time.
          </CardDescription>
        </CardHeader>
        <CardContent className="forecast-section-content">
          <div className="forecast-simulation-grid">
            <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Penyesuaian Forecast</span>
                <Badge variant={forecastAdjPct > 0 ? "amber" : forecastAdjPct < 0 ? "cyan" : "gray"}>
                  {forecastAdjPct > 0 ? `+${forecastAdjPct}%` : `${forecastAdjPct}%`}
                </Badge>
              </div>
              <input
                type="range"
                min={-20}
                max={30}
                step={5}
                value={forecastAdjPct}
                onChange={(e) => setForecastAdjPct(Number(e.target.value))}
                className="w-full accent-brand"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>-20%</span>
                <span>Normal (0%)</span>
                <span>+30%</span>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Buffer Keamanan Produksi</span>
                <Badge variant="blue">{bufferPct}%</Badge>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={bufferPct}
                onChange={(e) => setBufferPct(Number(e.target.value))}
                className="w-full accent-brand"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>0%</span>
                <span>Default (5%)</span>
                <span>20%</span>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Ambang Batas Urgent</span>
                <Badge variant="red">&lt; {urgentThresholdPct}%</Badge>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                step={5}
                value={urgentThresholdPct}
                onChange={(e) => setUrgentThresholdPct(Number(e.target.value))}
                className="w-full accent-brand"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>5%</span>
                <span>Default (15%)</span>
                <span>30%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="forecast-kpi-grid">
        <Card>
          <CardContent className="forecast-kpi-content">
            <div>
              <p className="text-xs text-muted-foreground">Forecast Hari Ini</p>
              <p className="mt-1 text-2xl font-bold">{totalForecastToday.toLocaleString("id-ID")}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Total target penjualan 30 toko
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--badge-blue-bg)] text-[var(--badge-blue-text)]">
              <TrendingUp className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="forecast-kpi-content">
            <div>
              <p className="text-xs text-muted-foreground">Rekomendasi Kirim</p>
              <p className="mt-1 text-2xl font-bold">{totalKirim.toLocaleString("id-ID")}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Forecast dikurangi sisa stok layak
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--badge-cyan-bg)] text-[var(--badge-cyan-text)]">
              <Truck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="forecast-kpi-content">
            <div>
              <p className="text-xs text-muted-foreground">Rencana Produksi</p>
              <p className="mt-1 text-2xl font-bold text-brand">
                {totalProduksi.toLocaleString("id-ID")}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Termasuk buffer {bufferPct}% (+{totalBuffer.toLocaleString("id-ID")} pcs)
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--badge-purple-bg)] text-[var(--badge-purple-text)]">
              <Factory className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="forecast-kpi-content">
            <div>
              <p className="text-xs text-muted-foreground">Alert Stok Urgent</p>
              <p className="mt-1 text-2xl font-bold text-[var(--badge-red-text)]">
                {urgentRows.length}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {urgentPct}% dari {simRecs.length} kombinasi toko-SKU
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-[var(--badge-red-bg)] text-[var(--badge-red-text)]">
              <AlertTriangle className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <div className="min-w-0">
        <Card>
          <CardHeader className="forecast-section-header">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="size-4 text-brand" />
              Ringkasan &amp; Rekomendasi AI
            </CardTitle>
            <CardDescription>Sorotan otomatis dari data forecast, stok, dan retur.</CardDescription>
          </CardHeader>
          <CardContent className="forecast-section-content forecast-insights-grid text-xs leading-relaxed">
            <div className="rounded-xl border border-[var(--badge-red-text)]/20 bg-[var(--badge-red-bg)] p-3">
              <div className="font-semibold text-[var(--badge-red-text)]">
                Prioritas Pengiriman Urgent ({urgentRows.length} item)
              </div>
              <p className="mt-1 text-foreground/85">
                Toko dengan kebutuhan kirim tertinggi adalah{" "}
                <strong>{topStore[0]?.code}</strong> ({topStore[0]?.name}) sebesar{" "}
                <strong>{topStore[0]?.kirim.toLocaleString("id-ID")} pcs</strong> ({topStore[0]?.urgent} SKU urgent).
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnlyUrgent(true)
                  setStoreFilter(ALL)
                  setPage(1)
                }}
                className="mt-1.5 font-semibold text-[var(--badge-red-text)] hover:underline"
              >
                Tampilkan hanya baris Urgent di tabel →
              </button>
            </div>

            <div className="rounded-xl border border-[var(--badge-blue-text)]/20 bg-[var(--badge-blue-bg)] p-3">
              <div className="font-semibold text-[var(--badge-blue-text)]">
                Beban Produksi Tertinggi: {topSku[0]?.skuCode}
              </div>
              <p className="mt-1 text-foreground/85">
                <strong>{topSku[0]?.productName}</strong> membutuhkan produksi{" "}
                <strong>{topSku[0]?.totalProduksi.toLocaleString("id-ID")} pcs</strong> (kirim{" "}
                {topSku[0]?.totalKirim.toLocaleString("id-ID")} + buffer{" "}
                {topSku[0]?.buffer.toLocaleString("id-ID")}).
              </p>
            </div>

            {highestReturSku && (
              <div className="rounded-xl border border-[var(--badge-amber-text)]/20 bg-[var(--badge-amber-bg)] p-3">
                <div className="font-semibold text-[var(--badge-amber-text)]">
                  Pantauan Retur Mingguan: {highestReturSku.skuCode}
                </div>
                <p className="mt-1 text-foreground/85">
                  Estimasi retur mingguan tertinggi pada{" "}
                  <strong>{highestReturSku.productName}</strong> sebesar{" "}
                  <strong>{highestReturSku.returMingguan.toLocaleString("id-ID")} pcs</strong>. Pastikan rotasi FEFO di toko berjalan ketat.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="forecast-chart-grid">
        <Card className="forecast-chart-card">
          <CardHeader className="forecast-section-header">
            <CardTitle className="text-sm">Kebutuhan Kirim vs Buffer Produksi per SKU</CardTitle>
            <CardDescription>Komposisi total rencana produksi ({bufferPct}% buffer).</CardDescription>
          </CardHeader>
          <CardContent className="forecast-section-content">
            <div className="forecast-chart-area">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={simPlan} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="skuCode" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="totalKirim" name="Kebutuhan Kirim" stackId="a" fill="#1f5aa6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="buffer" name={`Buffer (${bufferPct}%)`} stackId="a" fill="#ff6900" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="forecast-chart-card">
          <CardHeader className="forecast-section-header">
            <CardTitle className="text-sm">Top 8 Toko Kebutuhan Kirim Tertinggi</CardTitle>
            <CardDescription>Prioritas distribusi hari ini.</CardDescription>
          </CardHeader>
          <CardContent className="forecast-section-content">
            <div className="forecast-chart-area">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={topStore.slice(0, 8)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="code" type="category" width={54} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="kirim" name="Rekomendasi Kirim" fill="#1f5aa6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Tables */}
      <Tabs defaultValue="dispatch" className="forecast-tabs">
        <TabsList className="forecast-tabs-list">
          <TabsTrigger value="dispatch" className="forecast-tab-trigger">Prioritas Kirim Toko ({filteredRecs.length})</TabsTrigger>
          <TabsTrigger value="production" className="forecast-tab-trigger">Rencana Produksi Pabrik ({simPlan.length} SKU)</TabsTrigger>
        </TabsList>

        <TabsContent value="dispatch" className="min-w-0">
          <Card>
            <CardHeader className="forecast-section-header forecast-table-header">
              <div>
                <CardTitle className="text-sm">Daftar Prioritas Kirim</CardTitle>
                <CardDescription>
                  Diurutkan otomatis: status Urgent paling atas, lalu volume kirim terbesar.
                </CardDescription>
              </div>
              <div className="forecast-filter-grid">
                <div className="relative min-w-0">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Cari toko / SKU..."
                    className="h-10 w-full min-w-0 pl-8 text-xs"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setPage(1)
                    }}
                  />
                </div>
                <Select
                  value={storeFilter}
                  onValueChange={(v) => {
                    setStoreFilter(v)
                    setPage(1)
                  }}
                >
                  <SelectTrigger className="forecast-filter-select h-10 w-full min-w-0 text-xs">
                    <SelectValue placeholder="Semua Toko" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>Semua Toko</SelectItem>
                    {stores.map((s) => (
                      <SelectItem key={s.code} value={s.code}>
                        {s.code} · {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={skuFilter}
                  onValueChange={(v) => {
                    setSkuFilter(v)
                    setPage(1)
                  }}
                >
                  <SelectTrigger className="forecast-filter-select h-10 w-full min-w-0 text-xs">
                    <SelectValue placeholder="Semua SKU" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>Semua SKU</SelectItem>
                    {skus.map((k) => (
                      <SelectItem key={k.code} value={k.code}>
                        {k.code} · {k.productName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant={onlyUrgent ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => {
                    setOnlyUrgent((u) => !u)
                    setPage(1)
                  }}
                >
                  <AlertTriangle className="size-3.5" /> Urgent Saja
                </Button>
                <Button variant="brand" size="sm" onClick={approveAllVisibleNormal}>
                  <CheckCheck className="size-3.5" /> Approve Aman
                </Button>
              </div>
            </CardHeader>
            <CardContent className="forecast-section-content">
              <div className="min-w-0 overflow-hidden rounded-lg border border-border">
                <Table className="min-w-[780px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Toko</TableHead>
                      <TableHead>SKU / Produk</TableHead>
                      <TableHead className="text-right">Forecast</TableHead>
                      <TableHead className="text-right">Sisa Stok</TableHead>
                      <TableHead className="text-right">Rekomendasi Kirim</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedRecs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                          Tidak ada data yang cocok dengan filter.
                        </TableCell>
                      </TableRow>
                    )}
                    {pagedRecs.map((r) => {
                      const key = `${r.storeCode}-${r.skuCode}`
                      const isApproved = approved.has(key)
                      return (
                        <TableRow key={key}>
                          <TableCell>
                            <div className="font-medium text-xs">{r.storeCode}</div>
                            <div className="text-[11px] text-muted-foreground">{r.storeName}</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-xs">{r.skuCode}</div>
                            <div className="text-[11px] text-muted-foreground">{r.productName}</div>
                          </TableCell>
                          <TableCell className="text-right text-xs">{r.forecastToday}</TableCell>
                          <TableCell className="text-right text-xs">
                            {r.sisaStok}{" "}
                            <span className="text-muted-foreground">
                              ({Math.round(r.sisaStokPct * 100)}%)
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-semibold text-xs">
                            {r.rekomendasiKirim}
                          </TableCell>
                          <TableCell>
                            {r.urgent ? (
                              <Badge variant="red">Urgent</Badge>
                            ) : (
                              <Badge variant="green">Aman</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {isApproved ? (
                              <Badge variant="blue">
                                <Check className="size-3" /> Disetujui
                              </Badge>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-xs"
                                onClick={() => approveRow(r.storeCode, r.skuCode)}
                              >
                                Approve
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
              <div className="forecast-pagination"><TablePagination
                page={safePage}
                pageCount={pageCount}
                pageSize={pageSize}
                total={filteredRecs.length}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="production" className="min-w-0">
          <Card>
            <CardHeader className="forecast-section-header">
              <CardTitle className="text-sm">Rencana Produksi Pabrik per SKU</CardTitle>
              <CardDescription>
                Akumulasi kebutuhan kirim seluruh toko ditambah buffer keamanan {bufferPct}%.
              </CardDescription>
            </CardHeader>
            <CardContent className="forecast-section-content">
              <div className="min-w-0 overflow-hidden rounded-lg border border-border">
                <Table className="min-w-[960px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode SKU</TableHead>
                      <TableHead>Nama Produk</TableHead>
                      <TableHead className="text-right">Forecast</TableHead>
                      <TableHead className="text-right">Sisa Stok</TableHead>
                      <TableHead className="text-right">Kebutuhan Kirim</TableHead>
                      <TableHead className="text-right">Buffer ({bufferPct}%)</TableHead>
                      <TableHead className="text-right">Total Produksi</TableHead>
                      <TableHead className="text-right">Toko Urgent</TableHead>
                      <TableHead className="text-right">Est. Retur/Mgg</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {simPlan.map((p) => {
                      const sku = skuByCode(p.skuCode)
                      return (
                        <TableRow key={p.skuCode}>
                          <TableCell className="font-medium text-xs">{p.skuCode}</TableCell>
                          <TableCell className="text-xs">
                            {p.productName}{" "}
                            {sku && (
                              <span className="text-muted-foreground">({sku.shortCode})</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right text-xs">
                            {p.forecastToday.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell className="text-right text-xs">
                            {p.sisaStok.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell className="text-right text-xs">
                            {p.totalKirim.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            +{p.buffer.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell className="text-right font-bold text-xs text-brand">
                            {p.totalProduksi.toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant={p.urgentStores > 0 ? "red" : "green"}>
                              {p.urgentStores} toko
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            {p.returMingguan.toLocaleString("id-ID")}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
