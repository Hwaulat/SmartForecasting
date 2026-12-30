// SKU & mapping ke nama produk SPG — lihat halaman Asumsi untuk status
// "masih tebakan" pada mapping KH355 <-> kelahi satuan <-> KHB3 dan
// HAMPERS <-> hydroglow package.

export type Sku = {
  code: string // kode di laporan forecast, mis. KH355
  shortCode: string // kode singkat di form checker, mis. KHB3
  productName: string // nama produk versi SPG
  category: string
  shelfLifeDays: number
}

export const skus: Sku[] = [
  { code: "KH355", shortCode: "KHB3", productName: "Kelahi Satuan", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "CW355", shortCode: "CWB3", productName: "ABC", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "PP355", shortCode: "PPB3", productName: "Dece-2", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "HAMPERS", shortCode: "HMPR", productName: "Hydroglow Package", category: "Bundling", shelfLifeDays: 3 },
  { code: "SL355", shortCode: "SLB3", productName: "Imboost-1", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "WJ355", shortCode: "WJB3", productName: "Welos", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "VEBE355", shortCode: "VBB3", productName: "Vebe", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "BEBO355", shortCode: "BBB3", productName: "WJ", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "LOCHO2355", shortCode: "LCB3", productName: "Locho-2", category: "Fresh Snack", shelfLifeDays: 3 },
  { code: "CJ355", shortCode: "CJB3", productName: "Abc Satuan", category: "Fresh Snack", shelfLifeDays: 3 },
]

export const skuByCode = (code: string) => skus.find((s) => s.code === code)
export const skuByShortCode = (shortCode: string) => skus.find((s) => s.shortCode === shortCode)
