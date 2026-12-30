export type Role = "manajemen" | "admin" | "spg" | "checker"

export type AppUser = {
  username: string
  password: string
  name: string
  role: Role
  storeCode?: string // untuk SPG/Checker: toko yang ditugaskan
}

export const roleLabels: Record<Role, string> = {
  manajemen: "Manajemen",
  admin: "Admin",
  spg: "SPG",
  checker: "Checker",
}

export const users: AppUser[] = [
  { username: "manajemen", password: "demo123", name: "Dian Pratama", role: "manajemen" },
  { username: "admin", password: "demo123", name: "Rizky Hidayat", role: "admin" },
  { username: "spg.fhpi", password: "demo123", name: "Siti Amelia", role: "spg", storeCode: "FHPI" },
  { username: "checker.fhpi", password: "demo123", name: "Agus Setiawan", role: "checker", storeCode: "FHPI" },
]

export function findUser(username: string, password: string) {
  return users.find((u) => u.username === username && u.password === password)
}
