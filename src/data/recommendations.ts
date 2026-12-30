import { stores } from "./stores"
import { skus } from "./skus"
import { getForecastDataset, rowFor, sisaStokLayakJual } from "./forecast"

// Asumsi rekomendasi (lihat halaman Asumsi):
// - urgent jika sisa stok < 15% dari forecast hari ini
// - rekomendasi kirim = forecast hari ini - sisa stok layak jual
// - rencana produksi = total rekomendasi kirim (semua toko) + buffer 5%

export type Recommendation = {
  storeCode: string
  skuCode: string
  forecastToday: number
  sisaStok: number
  sisaStokPct: number
  rekomendasiKirim: number
  urgent: boolean
}

let cache: Recommendation[] | null = null

export function getRecommendations(): Recommendation[] {
  if (cache) return cache
  const { forecast } = getForecastDataset()
  const result: Recommendation[] = []
  for (const s of stores) {
    for (const k of skus) {
      const row = rowFor(forecast, s.code, k.code)
      const forecastToday = row ? row.values[0] : 0
      const sisaStok = sisaStokLayakJual(s.code, k.code)
      const sisaStokPct = forecastToday > 0 ? sisaStok / forecastToday : 0
      const rekomendasiKirim = Math.max(0, forecastToday - sisaStok)
      result.push({
        storeCode: s.code,
        skuCode: k.code,
        forecastToday,
        sisaStok,
        sisaStokPct,
        rekomendasiKirim,
        urgent: sisaStokPct < 0.15,
      })
    }
  }
  cache = result
  return result
}

export type ProductionPlanItem = {
  skuCode: string
  totalKirim: number
  buffer: number
  totalProduksi: number
}

export function getProductionPlan(): ProductionPlanItem[] {
  const recs = getRecommendations()
  return skus.map((k) => {
    const totalKirim = recs
      .filter((r) => r.skuCode === k.code)
      .reduce((a, r) => a + r.rekomendasiKirim, 0)
    const buffer = Math.ceil(totalKirim * 0.05)
    return {
      skuCode: k.code,
      totalKirim,
      buffer,
      totalProduksi: totalKirim + buffer,
    }
  })
}
