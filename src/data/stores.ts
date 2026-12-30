import { skus } from "./skus"
import { seededRandomFor } from "./random"

// Data dummy toko — pola mengikuti kode toko pada file "Estimasi PO Foodhall
// week 17 2026". Asumsi: ±30 toko contoh dari target cakupan penuh ±100 toko
// (lihat halaman Asumsi).

export type Store = {
  code: string
  name: string
  city: string
  lat: number
  lng: number
  radiusM: number
  skuCodes: string[]
}

type RawStore = Omit<Store, "skuCodes">

function assignStoreSkus(code: string): string[] {
  const allCodes = skus.map((s) => s.code)
  // Foodhall flagship membawa seluruh SKU, toko lain subset realistis (5–9 SKU)
  if (["FHPI", "FHSC", "FHPIM", "FHPS", "FHGI"].includes(code)) {
    return allCodes
  }
  const rand = seededRandomFor(`${code}-skus`)
  const isFoodhall = code.startsWith("FH")
  const targetCount = isFoodhall ? 7 + Math.floor(rand() * 4) : 5 + Math.floor(rand() * 3)
  const core = ["KH355", "CW355", "PP355"]
  const rest = allCodes.filter((c) => !core.includes(c))
  const picked = [...core]
  for (const c of rest) {
    if (picked.length >= targetCount) break
    if (rand() > 0.25) picked.push(c)
  }
  return allCodes.filter((c) => picked.includes(c))
}

const rawStores: RawStore[] = [
  { code: "DSAS", name: "Dept Store Alam Sutera", city: "Tangerang", lat: -6.2214, lng: 106.6508, radiusM: 100 },
  { code: "DFISA", name: "Dept Store Senayan City", city: "Jakarta Selatan", lat: -6.2270, lng: 106.7986, radiusM: 100 },
  { code: "DFMA", name: "Dept Store Mall Artha Gading", city: "Jakarta Utara", lat: -6.1483, lng: 106.9047, radiusM: 100 },
  { code: "FHPI", name: "Foodhall Pacific Place", city: "Jakarta Selatan", lat: -6.2246, lng: 106.8089, radiusM: 100 },
  { code: "FHSC", name: "Foodhall Senayan City", city: "Jakarta Selatan", lat: -6.2270, lng: 106.7986, radiusM: 100 },
  { code: "FHPIM", name: "Foodhall Plaza Indonesia", city: "Jakarta Pusat", lat: -6.1936, lng: 106.8225, radiusM: 100 },
  { code: "FHPS", name: "Foodhall Plaza Senayan", city: "Jakarta Selatan", lat: -6.2258, lng: 106.7994, radiusM: 100 },
  { code: "FHGI", name: "Foodhall Grand Indonesia", city: "Jakarta Pusat", lat: -6.1954, lng: 106.8206, radiusM: 100 },
  { code: "FHKG", name: "Foodhall Kota Kasablanka", city: "Jakarta Selatan", lat: -6.2242, lng: 106.8406, radiusM: 100 },
  { code: "FHSM", name: "Foodhall Summarecon Mal Serpong", city: "Tangerang", lat: -6.2402, lng: 106.6286, radiusM: 100 },
  { code: "FHCP", name: "Foodhall Central Park", city: "Jakarta Barat", lat: -6.1766, lng: 106.7917, radiusM: 100 },
  { code: "FHGW", name: "Foodhall Gandaria City", city: "Jakarta Selatan", lat: -6.2435, lng: 106.7823, radiusM: 100 },
  { code: "FHBX", name: "Foodhall Bintaro Xchange", city: "Tangerang Selatan", lat: -6.2694, lng: 106.7183, radiusM: 100 },
  { code: "FHSD", name: "Foodhall Sudirman", city: "Jakarta Selatan", lat: -6.2088, lng: 106.8227, radiusM: 100 },
  { code: "FHCT", name: "Foodhall Cilandak Town Square", city: "Jakarta Selatan", lat: -6.2884, lng: 106.8003, radiusM: 100 },
  { code: "FHLV", name: "Foodhall Lippo Mall Puri", city: "Jakarta Barat", lat: -6.1660, lng: 106.7391, radiusM: 100 },
  { code: "FHEX", name: "Foodhall Emporium Pluit", city: "Jakarta Utara", lat: -6.1252, lng: 106.7874, radiusM: 100 },
  { code: "FHBV", name: "Foodhall Bellezza", city: "Jakarta Selatan", lat: -6.2338, lng: 106.7935, radiusM: 100 },
  { code: "DSCT", name: "Dept Store Cilandak Town Square", city: "Jakarta Selatan", lat: -6.2884, lng: 106.8003, radiusM: 100 },
  { code: "DSGI", name: "Dept Store Grand Indonesia", city: "Jakarta Pusat", lat: -6.1954, lng: 106.8206, radiusM: 100 },
  { code: "FHBS", name: "Foodhall Baywalk Pluit", city: "Jakarta Utara", lat: -6.1082, lng: 106.7892, radiusM: 100 },
  { code: "FHKJ", name: "Foodhall Kemang Village", city: "Jakarta Selatan", lat: -6.2638, lng: 106.8143, radiusM: 100 },
  { code: "FHSB", name: "Foodhall Supermal Karawaci", city: "Tangerang", lat: -6.1744, lng: 106.6262, radiusM: 100 },
  { code: "FHAK", name: "Foodhall AEON Mall BSD", city: "Tangerang Selatan", lat: -6.3024, lng: 106.6507, radiusM: 100 },
  { code: "FHDP", name: "Foodhall Depok Town Square", city: "Depok", lat: -6.3728, lng: 106.8317, radiusM: 100 },
  { code: "FHMT", name: "Foodhall Mall Taman Anggrek", city: "Jakarta Barat", lat: -6.1783, lng: 106.7913, radiusM: 100 },
  { code: "FHBK", name: "Foodhall Bekasi Cyber Park", city: "Bekasi", lat: -6.2379, lng: 107.0005, radiusM: 100 },
  { code: "FHPK", name: "Foodhall Pejaten Village", city: "Jakarta Selatan", lat: -6.2851, lng: 106.8362, radiusM: 100 },
  { code: "FHSK", name: "Foodhall Living World Alam Sutera", city: "Tangerang", lat: -6.2256, lng: 106.6456, radiusM: 100 },
  { code: "FHBG", name: "Foodhall Botani Square Bogor", city: "Bogor", lat: -6.5958, lng: 106.7924, radiusM: 100 },
]

export const stores: Store[] = rawStores.map((s) => ({
  ...s,
  skuCodes: assignStoreSkus(s.code),
}))
