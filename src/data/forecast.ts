import { stores } from "./stores"
import { skus } from "./skus"
import { seededRandomFor } from "./random"

// Minggu berjalan: Sabtu s.d. Sabtu (week 17, 2026) — lihat Asumsi.
export const WEEK_LABEL = "Week 17 2026 (Sab 11 Apr – Sab 18 Apr 2026)"
export const DAY_COLUMNS = [
  "Sab 11/4",
  "Min 12/4",
  "Sen 13/4",
  "Sel 14/4",
  "Rab 15/4",
  "Kam 16/4",
  "Jum 17/4",
  "Sab 18/4",
] as const

export type DayRow = {
  storeCode: string
  skuCode: string
  status: "Forecast" | "Kirim" | "Retur"
  values: number[] // 8 angka sesuai DAY_COLUMNS
  grandTotal: number
}

function baseVolumeFor(storeCode: string, skuCode: string) {
  const r = seededRandomFor(`${storeCode}-${skuCode}-base`)()
  // Foodhall (FH) cenderung lebih tinggi volumenya dibanding Dept Store (DS/DF)
  const isFoodhall = storeCode.startsWith("FH")
  const floor = isFoodhall ? 18 : 8
  const span = isFoodhall ? 55 : 28
  return Math.round(floor + r * span)
}

function buildRow(storeCode: string, skuCode: string, status: DayRow["status"]): DayRow {
  const base = baseVolumeFor(storeCode, skuCode)
  const rand = seededRandomFor(`${storeCode}-${skuCode}-${status}`)
  const values: number[] = []
  for (let i = 0; i < 8; i++) {
    const wobble = rand() * 0.5 - 0.1
    let v = Math.max(0, Math.round(base * (1 + wobble)))
    if (status === "Retur") v = Math.round(v * (0.03 + rand() * 0.07))
    if (status === "Kirim") v = Math.round(v * (0.92 + rand() * 0.1))
    values.push(v)
  }
  const grandTotal = values.reduce((a, b) => a + b, 0)
  return { storeCode, skuCode, status, values, grandTotal }
}

export type ForecastDataset = {
  forecast: DayRow[]
  kirim: DayRow[]
  retur: DayRow[]
}

let cache: ForecastDataset | null = null

export function getForecastDataset(): ForecastDataset {
  if (cache) return cache
  const forecast: DayRow[] = []
  const kirim: DayRow[] = []
  const retur: DayRow[] = []
  for (const s of stores) {
    for (const k of skus) {
      forecast.push(buildRow(s.code, k.code, "Forecast"))
      kirim.push(buildRow(s.code, k.code, "Kirim"))
      retur.push(buildRow(s.code, k.code, "Retur"))
    }
  }
  cache = { forecast, kirim, retur }
  return cache
}

export function rowFor(
  dataset: DayRow[],
  storeCode: string,
  skuCode: string
): DayRow | undefined {
  return dataset.find((r) => r.storeCode === storeCode && r.skuCode === skuCode)
}

// Angka "sisa stok layak jual" hari ini, dipakai untuk rekomendasi kirim.
export function sisaStokLayakJual(storeCode: string, skuCode: string): number {
  const rand = seededRandomFor(`${storeCode}-${skuCode}-sisa`)
  const { forecast } = getForecastDataset()
  const row = rowFor(forecast, storeCode, skuCode)
  const todayForecast = row ? row.values[0] : 10
  const ratio = rand() * 0.45 // 0 - 45% dari forecast hari ini tersisa
  return Math.round(todayForecast * ratio)
}
