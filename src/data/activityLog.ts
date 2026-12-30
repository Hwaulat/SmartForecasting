export type ActivityLog = {
  id: string
  timestamp: string // ISO
  actor: string
  role: string
  storeCode: string
  action: string
  lat: number
  lng: number
  distanceFromStoreM: number
  status: "sukses" | "ditolak"
  note?: string
  hasPhoto?: boolean // submit SPG selalu sertakan foto wajib
}

export const activityLogs: ActivityLog[] = [
  {
    id: "LOG-0001",
    timestamp: "2026-04-17T08:12:03+07:00",
    actor: "Siti Amelia",
    role: "SPG",
    hasPhoto: true,
    storeCode: "FHPI",
    action: "Submit laporan stok harian",
    lat: -6.2246,
    lng: 106.8089,
    distanceFromStoreM: 18,
    status: "sukses",
  },
  {
    id: "LOG-0002",
    timestamp: "2026-04-17T08:14:51+07:00",
    actor: "Siti Amelia",
    role: "SPG",
    hasPhoto: true,
    storeCode: "FHPI",
    action: "Submit laporan stok harian",
    lat: -6.2401,
    lng: 106.8295,
    distanceFromStoreM: 2430,
    status: "ditolak",
    note: "Input ditolak: lokasi 2.43 km di luar radius 100 m toko FHPI (Foodhall Pacific Place).",
  },
  {
    id: "LOG-0003",
    timestamp: "2026-04-17T09:01:22+07:00",
    actor: "Agus Setiawan",
    role: "Checker",
    storeCode: "FHPI",
    action: "Submit verifikasi stok checker",
    lat: -6.2247,
    lng: 106.8090,
    distanceFromStoreM: 24,
    status: "sukses",
  },
  {
    id: "LOG-0004",
    timestamp: "2026-04-16T07:58:10+07:00",
    actor: "Siti Amelia",
    role: "SPG",
    hasPhoto: true,
    storeCode: "FHPI",
    action: "Submit laporan stok harian",
    lat: -6.2245,
    lng: 106.8088,
    distanceFromStoreM: 12,
    status: "sukses",
  },
  {
    id: "LOG-0005",
    timestamp: "2026-04-16T10:41:37+07:00",
    actor: "Rizky Hidayat",
    role: "Admin",
    storeCode: "-",
    action: "Update master data toko (tambah FHBG)",
    lat: -6.2088,
    lng: 106.8456,
    distanceFromStoreM: 0,
    status: "sukses",
  },
  {
    id: "LOG-0006",
    timestamp: "2026-04-15T08:05:44+07:00",
    actor: "Siti Amelia",
    role: "SPG",
    hasPhoto: true,
    storeCode: "FHPI",
    action: "Submit laporan stok harian",
    lat: -6.2249,
    lng: 106.8092,
    distanceFromStoreM: 34,
    status: "sukses",
  },
  {
    id: "LOG-0007",
    timestamp: "2026-04-14T16:22:09+07:00",
    actor: "Dian Pratama",
    role: "Manajemen",
    storeCode: "-",
    action: "Melihat dashboard forecasting (export tidak dilakukan)",
    lat: -6.2088,
    lng: 106.8456,
    distanceFromStoreM: 0,
    status: "sukses",
  },
]
