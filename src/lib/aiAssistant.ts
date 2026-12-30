import { stores, type Store } from "@/data/stores"
import { skus, skuByCode, type Sku } from "@/data/skus"
import { getRecommendations, getProductionPlan } from "@/data/recommendations"
import { getForecastDataset } from "@/data/forecast"

export type ReplyMetric = {
  label: string
  value: string
  tone?: "default" | "red" | "green" | "blue" | "amber"
}

export type ReplyItem = {
  title: string
  subtitle?: string
  value: string
  badge?: {
    label: string
    variant: "red" | "green" | "blue" | "amber"
  }
}

export type AssistantReply = {
  text: string
  metrics?: ReplyMetric[]
  items?: ReplyItem[]
  actionLink?: {
    label: string
    to: string
  }
  followUps?: string[]
}

export const QUICK_PROMPTS = [
  "Stok urgent hari ini",
  "Ringkasan rencana produksi",
  "Toko kirim terbanyak",
  "Cek produksi KH355",
]

function findMentionedSku(q: string): Sku | undefined {
  const lower = q.toLowerCase()
  return skus.find(
    (s) =>
      lower.includes(s.code.toLowerCase()) ||
      lower.includes(s.shortCode.toLowerCase()) ||
      lower.includes(s.productName.toLowerCase())
  )
}

function findMentionedStore(q: string): Store | undefined {
  const lower = q.toLowerCase()
  // Cocokkan kode toko sebagai kata utuh terlebih dahulu agar tidak salah match
  const byCode = stores.find((s) => {
    const pattern = new RegExp(`\\b${s.code.toLowerCase()}\\b`)
    return pattern.test(lower)
  })
  if (byCode) return byCode

  // Cocokkan nama toko atau bagian nama yang cukup spesifik (tanpa "foodhall"/"dept store" saja)
  return stores.find((s) => {
    const cleanName = s.name
      .toLowerCase()
      .replace(/^foodhall\s+/, "")
      .replace(/^dept store\s+/, "")
    return lower.includes(s.name.toLowerCase()) || (cleanName.length >= 4 && lower.includes(cleanName))
  })
}

function formatNumber(n: number): string {
  return n.toLocaleString("id-ID")
}

export function generateAssistantReply(query: string): AssistantReply {
  const q = query.trim()
  const lower = q.toLowerCase()

  const recs = getRecommendations()
  const plan = getProductionPlan()
  const mentionedSku = findMentionedSku(q)
  const mentionedStore = findMentionedStore(q)

  // 1. Spesifik Toko + SKU
  if (mentionedStore && mentionedSku) {
    const rec = recs.find(
      (r) => r.storeCode === mentionedStore.code && r.skuCode === mentionedSku.code
    )
    if (rec) {
      return {
        text: `Detail rekomendasi untuk ${mentionedStore.name} (${mentionedStore.code}) pada SKU ${mentionedSku.code} (${mentionedSku.productName}) hari ini:`,
        metrics: [
          { label: "Forecast Hari Ini", value: `${formatNumber(rec.forecastToday)} pcs` },
          {
            label: "Sisa Stok Layak",
            value: `${formatNumber(rec.sisaStok)} pcs (${Math.round(rec.sisaStokPct * 100)}%)`,
            tone: rec.urgent ? "red" : "green",
          },
          {
            label: "Rekomendasi Kirim",
            value: `${formatNumber(rec.rekomendasiKirim)} pcs`,
            tone: "blue",
          },
          {
            label: "Status",
            value: rec.urgent ? "Urgent (<15%)" : "Aman",
            tone: rec.urgent ? "red" : "green",
          },
        ],
        actionLink: { label: "Lihat di Rekomendasi", to: "/rekomendasi" },
        followUps: [
          `Cek produksi ${mentionedSku.code}`,
          `Semua rekomendasi ${mentionedStore.code}`,
        ],
      }
    }
  }

  // 2. Tanya Urgent / Kritis / Menipis
  if (/(urgent|kritis|menipis|habis|prioritas|darurat)/.test(lower)) {
    let urgentRows = recs.filter((r) => r.urgent)
    if (mentionedStore) {
      urgentRows = urgentRows.filter((r) => r.storeCode === mentionedStore.code)
    }
    if (mentionedSku) {
      urgentRows = urgentRows.filter((r) => r.skuCode === mentionedSku.code)
    }
    urgentRows.sort((a, b) => b.rekomendasiKirim - a.rekomendasiKirim)

    const totalUrgentKirim = urgentRows.reduce((acc, r) => acc + r.rekomendasiKirim, 0)
    const top5 = urgentRows.slice(0, 5)

    if (urgentRows.length === 0) {
      return {
        text: "Tidak ada item berstatus Urgent (< 15% sisa stok) untuk filter yang diminta.",
        followUps: ["Stok urgent hari ini", "Ringkasan rencana produksi"],
      }
    }

    return {
      text: `Terdapat ${urgentRows.length} kombinasi toko-SKU berstatus Urgent (sisa stok < 15% dari forecast hari ini). Berikut 5 prioritas kirim terbesar:`,
      metrics: [
        { label: "Total Item Urgent", value: `${urgentRows.length} baris`, tone: "red" },
        { label: "Total Kirim Urgent", value: `${formatNumber(totalUrgentKirim)} pcs`, tone: "blue" },
      ],
      items: top5.map((r) => {
        const sku = skuByCode(r.skuCode)
        return {
          title: `${r.storeCode} · ${r.skuCode}`,
          subtitle: `${sku?.productName ?? r.skuCode} — sisa ${r.sisaStok} pcs (${Math.round(r.sisaStokPct * 100)}%)`,
          value: `Kirim ${formatNumber(r.rekomendasiKirim)}`,
          badge: { label: "Urgent", variant: "red" },
        }
      }),
      actionLink: { label: "Kelola di Halaman Rekomendasi", to: "/rekomendasi" },
      followUps: ["Ringkasan rencana produksi", "Toko kirim terbanyak"],
    }
  }

  // 3. Spesifik SKU (Produksi & Rekomendasi)
  if (mentionedSku) {
    const skuPlan = plan.find((p) => p.skuCode === mentionedSku.code)
    const skuRecs = recs
      .filter((r) => r.skuCode === mentionedSku.code)
      .sort((a, b) => b.rekomendasiKirim - a.rekomendasiKirim)
    const urgentCount = skuRecs.filter((r) => r.urgent).length

    return {
      text: `Ringkasan rencana produksi & distribusi untuk ${mentionedSku.code} (${mentionedSku.productName}):`,
      metrics: [
        { label: "Total Kirim Toko", value: `${formatNumber(skuPlan?.totalKirim ?? 0)} pcs` },
        { label: "Buffer Produksi (5%)", value: `${formatNumber(skuPlan?.buffer ?? 0)} pcs`, tone: "amber" },
        { label: "Total Rencana Produksi", value: `${formatNumber(skuPlan?.totalProduksi ?? 0)} pcs`, tone: "blue" },
        { label: "Toko Urgent", value: `${urgentCount} toko`, tone: urgentCount > 0 ? "red" : "green" },
      ],
      items: skuRecs.slice(0, 4).map((r) => ({
        title: r.storeCode,
        subtitle: `Forecast ${r.forecastToday} · Sisa ${r.sisaStok} pcs`,
        value: `${formatNumber(r.rekomendasiKirim)} pcs`,
        badge: r.urgent
          ? { label: "Urgent", variant: "red" }
          : { label: "Aman", variant: "green" },
      })),
      actionLink: { label: "Detail Rencana Produksi", to: "/rekomendasi" },
      followUps: [`Stok urgent ${mentionedSku.code}`, "Ringkasan rencana produksi"],
    }
  }

  // 4. Spesifik Toko
  if (mentionedStore) {
    const storeRecs = recs
      .filter((r) => r.storeCode === mentionedStore.code)
      .sort((a, b) => b.rekomendasiKirim - a.rekomendasiKirim)
    const totalKirim = storeRecs.reduce((acc, r) => acc + r.rekomendasiKirim, 0)
    const urgentCount = storeRecs.filter((r) => r.urgent).length

    return {
      text: `Ringkasan rekomendasi kirim untuk ${mentionedStore.name} (${mentionedStore.code}, ${mentionedStore.city}):`,
      metrics: [
        { label: "Total Rekomendasi Kirim", value: `${formatNumber(totalKirim)} pcs`, tone: "blue" },
        { label: "SKU Urgent", value: `${urgentCount} dari ${storeRecs.length} SKU`, tone: urgentCount > 0 ? "red" : "green" },
      ],
      items: storeRecs.slice(0, 5).map((r) => {
        const sku = skuByCode(r.skuCode)
        return {
          title: `${r.skuCode} · ${sku?.productName ?? ""}`,
          subtitle: `Forecast ${r.forecastToday} · Sisa ${r.sisaStok} pcs`,
          value: `Kirim ${formatNumber(r.rekomendasiKirim)}`,
          badge: r.urgent
            ? { label: "Urgent", variant: "red" }
            : { label: "Aman", variant: "green" },
        }
      }),
      actionLink: { label: "Buka Halaman Rekomendasi", to: "/rekomendasi" },
      followUps: [`Stok urgent ${mentionedStore.code}`, "Toko kirim terbanyak"],
    }
  }

  // 5. Rencana Produksi Keseluruhan
  if (/(produksi|buffer|pabrik|buat|masak|total produksi)/.test(lower)) {
    const sortedPlan = [...plan].sort((a, b) => b.totalProduksi - a.totalProduksi)
    const grandKirim = sortedPlan.reduce((a, p) => a + p.totalKirim, 0)
    const grandBuffer = sortedPlan.reduce((a, p) => a + p.buffer, 0)
    const grandProduksi = sortedPlan.reduce((a, p) => a + p.totalProduksi, 0)

    return {
      text: `Rencana produksi hari ini mencakup ${skus.length} SKU dengan buffer keamanan 5% di atas total kebutuhan kirim ke ${stores.length} toko:`,
      metrics: [
        { label: "Total Kebutuhan Kirim", value: `${formatNumber(grandKirim)} pcs` },
        { label: "Total Buffer (5%)", value: `${formatNumber(grandBuffer)} pcs`, tone: "amber" },
        { label: "Total Rencana Produksi", value: `${formatNumber(grandProduksi)} pcs`, tone: "blue" },
      ],
      items: sortedPlan.slice(0, 5).map((p) => {
        const sku = skuByCode(p.skuCode)
        return {
          title: `${p.skuCode} · ${sku?.productName ?? ""}`,
          subtitle: `Kirim ${formatNumber(p.totalKirim)} + Buffer ${formatNumber(p.buffer)}`,
          value: `${formatNumber(p.totalProduksi)} pcs`,
          badge: { label: "Produksi", variant: "blue" },
        }
      }),
      actionLink: { label: "Lihat Semua di Rekomendasi", to: "/rekomendasi" },
      followUps: ["Stok urgent hari ini", "Cek produksi KH355"],
    }
  }

  // 6. Toko Kirim Terbanyak / Top Store
  if (/(toko|store|terbanyak|terbesar|foodhall|dept)/.test(lower)) {
    const byStore = stores
      .map((s) => {
        const rows = recs.filter((r) => r.storeCode === s.code)
        const totalKirim = rows.reduce((a, r) => a + r.rekomendasiKirim, 0)
        const urgentCount = rows.filter((r) => r.urgent).length
        return { store: s, totalKirim, urgentCount }
      })
      .sort((a, b) => b.totalKirim - a.totalKirim)

    return {
      text: `Berikut 5 toko dengan total rekomendasi kirim tertinggi hari ini:`,
      items: byStore.slice(0, 5).map(({ store, totalKirim, urgentCount }) => ({
        title: `${store.code} · ${store.name}`,
        subtitle: `${store.city} — ${urgentCount} SKU urgent`,
        value: `${formatNumber(totalKirim)} pcs`,
        badge:
          urgentCount > 0
            ? { label: `${urgentCount} Urgent`, variant: "red" }
            : { label: "Aman", variant: "green" },
      })),
      actionLink: { label: "Buka Halaman Rekomendasi", to: "/rekomendasi" },
      followUps: ["Stok urgent hari ini", "Ringkasan rencana produksi"],
    }
  }

  // 7. Forecast / Retur Umum
  if (/(forecast|prediksi|retur|ringkasan|rekomendasi|kirim)/.test(lower)) {
    const { forecast, retur } = getForecastDataset()
    const totalForecastToday = forecast.reduce((a, r) => a + (r.values[0] ?? 0), 0)
    const totalReturWeek = retur.reduce((a, r) => a + r.grandTotal, 0)
    const totalKirimToday = recs.reduce((a, r) => a + r.rekomendasiKirim, 0)
    const urgentCount = recs.filter((r) => r.urgent).length

    return {
      text: `Ringkasan operasional & rekomendasi kirim hari ini untuk ${stores.length} toko dan ${skus.length} SKU:`,
      metrics: [
        { label: "Forecast Hari Ini", value: `${formatNumber(totalForecastToday)} pcs` },
        { label: "Rekomendasi Kirim", value: `${formatNumber(totalKirimToday)} pcs`, tone: "blue" },
        { label: "Item Urgent", value: `${urgentCount} baris`, tone: "red" },
        { label: "Estimasi Retur Mingguan", value: `${formatNumber(totalReturWeek)} pcs`, tone: "amber" },
      ],
      actionLink: { label: "Buka Halaman Rekomendasi", to: "/rekomendasi" },
      followUps: ["Stok urgent hari ini", "Ringkasan rencana produksi", "Toko kirim terbanyak"],
    }
  }

  // 8. Fallback / Panduan
  return {
    text: "Saya dapat membantu Anda mengecek rekomendasi kirim, status stok urgent, dan rencana produksi per SKU atau per toko. Coba tanyakan misalnya:",
    followUps: QUICK_PROMPTS,
  }
}
