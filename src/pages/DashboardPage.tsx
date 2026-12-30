import * as React from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { TrendingUp, Package, AlertTriangle, Store as StoreIcon, RotateCcw, Eye } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { IconActionButton } from "@/components/ui/icon-action-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { stores, type Store } from "@/data/stores"
import { skus } from "@/data/skus"
import {
  DAY_COLUMNS,
  WEEK_LABEL,
  getForecastDataset,
  rowFor,
} from "@/data/forecast"
import { getRecommendations } from "@/data/recommendations"

const ALL = "__all__"

type StatusFilter = "semua" | "Forecast" | "Kirim" | "Retur"

export default function DashboardPage() {
  const [storeFilter, setStoreFilter] = React.useState(ALL)
  const [skuFilter, setSkuFilter] = React.useState(ALL)
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("semua")
  const [period, setPeriod] = React.useState<"harian" | "mingguan">("harian")
  const [detailStore, setDetailStore] = React.useState<Store | null>(null)

  const dataset = React.useMemo(() => getForecastDataset(), [])
  const recs = React.useMemo(() => getRecommendations(), [])

  const relevantStores = storeFilter === ALL ? stores : stores.filter((s) => s.code === storeFilter)
  const relevantSkus = skuFilter === ALL ? skus : skus.filter((s) => s.code === skuFilter)

  const showForecast = statusFilter === "semua" || statusFilter === "Forecast"
  const showKirim = statusFilter === "semua" || statusFilter === "Kirim"
  const showRetur = statusFilter === "semua" || statusFilter === "Retur"

  const chartData = DAY_COLUMNS.map((day, i) => {
    const point: Record<string, string | number> = { day }
    let forecastTotal = 0
    let kirimTotal = 0
    let returTotal = 0
    for (const s of relevantStores) {
      for (const k of relevantSkus) {
        const f = rowFor(dataset.forecast, s.code, k.code)
        const kr = rowFor(dataset.kirim, s.code, k.code)
        const rt = rowFor(dataset.retur, s.code, k.code)
        forecastTotal += f ? f.values[i] : 0
        kirimTotal += kr ? kr.values[i] : 0
        returTotal += rt ? rt.values[i] : 0
      }
    }
    point.forecast = forecastTotal
    point.kirim = kirimTotal
    point.retur = returTotal
    return point
  })

  const forecastTotalFor = (s: { code: string }) => {
    let total = 0
    for (const k of relevantSkus) {
      const f = rowFor(dataset.forecast, s.code, k.code)
      total += f ? (period === "harian" ? f.values[0] : f.grandTotal) : 0
    }
    return total
  }

  const topStores = [...relevantStores]
    .map((s) => ({ store: s.code, total: forecastTotalFor(s) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)

  const perSkuTotals = [...relevantSkus]
    .map((k) => {
      let total = 0
      for (const s of relevantStores) {
        const f = rowFor(dataset.forecast, s.code, k.code)
        total += f ? (period === "harian" ? f.values[0] : f.grandTotal) : 0
      }
      return { sku: k.code, produk: k.productName, total }
    })
    .sort((a, b) => b.total - a.total)

  const totalForecastToday = relevantStores.reduce((acc, s) => {
    return (
      acc +
      relevantSkus.reduce((a, k) => {
        const f = rowFor(dataset.forecast, s.code, k.code)
        return a + (f ? f.values[0] : 0)
      }, 0)
    )
  }, 0)

  const totalForecastWeek = relevantStores.reduce((acc, s) => {
    return (
      acc +
      relevantSkus.reduce((a, k) => {
        const f = rowFor(dataset.forecast, s.code, k.code)
        return a + (f ? f.grandTotal : 0)
      }, 0)
    )
  }, 0)

  const relevantUrgent = recs.filter(
    (r) =>
      r.urgent &&
      (storeFilter === ALL || r.storeCode === storeFilter) &&
      (skuFilter === ALL || r.skuCode === skuFilter)
  )

  const urgentCountByStore = (storeCode: string) =>
    recs.filter((r) => r.urgent && r.storeCode === storeCode).length

  function resetFilter() {
    setStoreFilter(ALL)
    setSkuFilter(ALL)
    setStatusFilter("semua")
    setPeriod("harian")
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <FilterSelect
              label="Toko"
              value={storeFilter}
              onChange={setStoreFilter}
              options={[{ value: ALL, label: "Semua Toko" }, ...stores.map((s) => ({ value: s.code, label: `${s.code} — ${s.name}` }))]}
            />
            <FilterSelect
              label="SKU"
              value={skuFilter}
              onChange={setSkuFilter}
              options={[{ value: ALL, label: "Semua SKU" }, ...skus.map((s) => ({ value: s.code, label: `${s.code} (${s.productName})` }))]}
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
              options={[
                { value: "semua", label: "Semua Status" },
                { value: "Forecast", label: "Forecast" },
                { value: "Kirim", label: "Kirim" },
                { value: "Retur", label: "Retur" },
              ]}
            />
            <Button variant="outline" size="sm" onClick={resetFilter}>
              <RotateCcw className="size-3.5" /> Reset Filter
            </Button>
          </div>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as "harian" | "mingguan")}>
            <TabsList>
              <TabsTrigger value="harian">Harian</TabsTrigger>
              <TabsTrigger value="mingguan">Mingguan</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Forecast Hari Ini"
          value={totalForecastToday.toLocaleString("id-ID")}
          hint="total unit, semua SKU terpilih"
        />
        <StatCard
          icon={Package}
          label={`Forecast ${WEEK_LABEL.split(" (")[0]}`}
          value={totalForecastWeek.toLocaleString("id-ID")}
          hint="Grand Total minggu berjalan"
        />
        <StatCard
          icon={StoreIcon}
          label="Toko Terpantau"
          value={relevantStores.length.toString()}
          hint="dari target cakupan ±100 toko"
        />
        <StatCard
          icon={AlertTriangle}
          label="SKU/Toko Urgent"
          value={relevantUrgent.length.toString()}
          hint="sisa stok < 15% forecast"
          tone="warning"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Forecast vs Kirim vs Retur — {period === "harian" ? "Harian" : "Mingguan"}</CardTitle>
            <CardDescription>{WEEK_LABEL}</CardDescription>
          </CardHeader>
          <CardContent className="pb-5">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {showForecast && (
                  <Line type="monotone" dataKey="forecast" name="Forecast" stroke="var(--chart-2)" strokeWidth={2.5} dot={false} />
                )}
                {showKirim && (
                  <Line type="monotone" dataKey="kirim" name="Kirim" stroke="var(--chart-1)" strokeWidth={2.5} dot={false} />
                )}
                {showRetur && (
                  <Line type="monotone" dataKey="retur" name="Retur" stroke="var(--destructive)" strokeWidth={2.5} dot={false} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Forecast Tertinggi per Toko</CardTitle>
            <CardDescription>Top 10 toko, diurutkan tertinggi (filter aktif)</CardDescription>
          </CardHeader>
          <CardContent className="pb-5">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topStores} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="store" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="total" name="Forecast" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Forecast per SKU</CardTitle>
          <CardDescription>
            Total forecast {period === "harian" ? "hari ini" : "minggu berjalan"} per SKU (filter toko aktif)
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-5">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={perSkuTotals} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="sku" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value, _name, item) => [value, item.payload.produk] as [number, string]}
              />
              <Bar dataKey="total" name="Forecast" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {relevantUrgent.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-warning" />
              SKU / Toko dengan Status Urgent
            </CardTitle>
            <CardDescription>Sisa stok layak jual di bawah 15% dari forecast hari ini</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pb-5">
            {relevantUrgent.slice(0, 24).map((r) => (
              <Badge key={`${r.storeCode}-${r.skuCode}`} variant="amber">
                {r.storeCode} · {r.skuCode} · sisa {Math.round(r.sisaStokPct * 100)}%
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Forecast per Toko</CardTitle>
          <CardDescription>Klik ikon mata untuk detail per SKU di toko tersebut.</CardDescription>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Toko</TableHead>
                  <TableHead className="text-right">Forecast Hari Ini</TableHead>
                  <TableHead className="text-right">Forecast Minggu</TableHead>
                  <TableHead className="text-right">Urgent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {relevantStores.map((s) => {
                  let today = 0
                  let week = 0
                  for (const k of relevantSkus) {
                    const f = rowFor(dataset.forecast, s.code, k.code)
                    today += f ? f.values[0] : 0
                    week += f ? f.grandTotal : 0
                  }
                  const urgentN = urgentCountByStore(s.code)
                  return (
                    <TableRow key={s.code}>
                      <TableCell>
                        <IconActionButton title="Lihat detail" onClick={() => setDetailStore(s)}>
                          <Eye className="size-4" />
                        </IconActionButton>
                      </TableCell>
                      <TableCell className="font-medium">{s.code}</TableCell>
                      <TableCell className="text-muted-foreground">{s.name}</TableCell>
                      <TableCell className="text-right">{today.toLocaleString("id-ID")}</TableCell>
                      <TableCell className="text-right">{week.toLocaleString("id-ID")}</TableCell>
                      <TableCell className="text-right">
                        {urgentN > 0 ? (
                          <Badge variant="amber">{urgentN}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!detailStore} onOpenChange={(o) => !o && setDetailStore(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Forecast — {detailStore?.code}</DialogTitle>
            <DialogDescription>{detailStore?.name}, {detailStore?.city}</DialogDescription>
          </DialogHeader>
          {detailStore && (
            <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-border scrollbar-thin">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Forecast Hari Ini</TableHead>
                    <TableHead className="text-right">Kirim Hari Ini</TableHead>
                    <TableHead className="text-right">Retur Hari Ini</TableHead>
                    <TableHead className="text-right">Grand Total Minggu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {skus.map((k) => {
                    const f = rowFor(dataset.forecast, detailStore.code, k.code)
                    const kr = rowFor(dataset.kirim, detailStore.code, k.code)
                    const rt = rowFor(dataset.retur, detailStore.code, k.code)
                    return (
                      <TableRow key={k.code}>
                        <TableCell className="font-medium">{k.code}</TableCell>
                        <TableCell className="text-muted-foreground">{k.productName}</TableCell>
                        <TableCell className="text-right">{f ? f.values[0] : 0}</TableCell>
                        <TableCell className="text-right">{kr ? kr.values[0] : 0}</TableCell>
                        <TableCell className="text-right">{rt ? rt.values[0] : 0}</TableCell>
                        <TableCell className="text-right font-semibold">{f ? f.grandTotal : 0}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9 w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "brand",
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  hint: string
  tone?: "brand" | "warning"
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between py-5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
        </div>
        <div
          className={
            tone === "warning"
              ? "flex size-9 items-center justify-center rounded-lg bg-warning/10 text-warning"
              : "flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand"
          }
        >
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
  )
}
