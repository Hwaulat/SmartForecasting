import * as React from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Eye, EyeOff, Lock, User, Boxes } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"
import { findUser, roleLabels, users, type Role } from "@/data/users"

const demoAccounts: { role: Role; username: string }[] = [
  { role: "manajemen", username: "manajemen" },
  { role: "admin", username: "admin" },
  { role: "spg", username: "spg.fhpi" },
  { role: "checker", username: "checker.fhpi" },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      const found = findUser(username.trim(), password)
      setLoading(false)
      if (!found) {
        setError("Invalid username or password")
        return
      }
      login(found)
      toast.success(`Selamat datang, ${found.name}`)
      const home: Record<Role, string> = {
        manajemen: "/dashboard",
        admin: "/dashboard",
        spg: "/form-spg",
        checker: "/form-checker",
      }
      navigate(home[found.role])
    }, 400)
  }

  function fillDemo(u: string) {
    const acc = users.find((x) => x.username === u)
    if (!acc) return
    setUsername(acc.username)
    setPassword(acc.password)
    setError(null)
  }

  return (
    <div className="flex min-h-dvh w-full">
      {/* Kolom kiri — form, mengikuti layout login JFE MMS (40/60 split) */}
      <div className="flex w-full flex-col justify-center px-8 py-10 sm:px-16 lg:w-2/5 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-brand shadow-[0_6px_16px_rgba(31,90,166,0.35)]">
              <Boxes className="size-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">InvenSmart</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">Selamat Datang 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Masuk dengan akun yang terdaftar untuk peran Anda
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="cth. manajemen"
                  className="pl-10"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {error && <p className="text-xs font-medium text-destructive">{error}</p>}
            </div>

            <Button
              type="submit"
              variant="brand"
              size="lg"
              className="w-full"
              disabled={loading || !username || !password}
            >
              {loading ? "Memproses..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-dashed border-border p-4">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              Demo akun per peran (klik untuk isi otomatis)
            </p>
            <div className="flex flex-wrap gap-2">
              {demoAccounts.map((d) => (
                <button
                  key={d.username}
                  type="button"
                  onClick={() => fillDemo(d.username)}
                  className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium hover:bg-accent"
                >
                  {roleLabels[d.role]}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Password semua akun demo: <code className="rounded bg-muted px-1 py-0.5">demo123</code>
            </p>
          </div>
        </div>
      </div>

      {/* Kolom kanan — hero, gradient abstrak (bukan foto berlisensi) */}
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#2c6fc4_0%,#0f2a4d_55%,#060f1f_100%)]" />
        <svg
          className="absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 400 400"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="white" strokeWidth="0.6" fill="none">
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="400" />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1="0" y1={i * 40} x2="400" y2={i * 40} />
            ))}
          </g>
        </svg>
        <div className="relative flex h-full flex-col justify-center px-16 text-white">
          <h2 className="max-w-lg text-4xl font-bold leading-tight">
            Forecasting &amp; Inventory yang Lebih Presisi untuk Jaringan Toko Anda
          </h2>
          <p className="mt-4 max-w-md text-sm text-white/80">
            Pantau forecast, rekomendasi kirim, dan produksi harian per toko &amp; SKU
            dalam satu dashboard — dari rak toko sampai ke lantai produksi.
          </p>
          <div className="mt-10 max-w-sm rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="font-semibold">Real-time Insight &amp; Validasi Lapangan</p>
            <p className="mt-2 text-sm text-white/80">
              Input SPG &amp; Checker tervalidasi GPS dan foto wajib, sehingga data stok
              harian lebih akurat untuk forecasting minggu berikutnya.
            </p>
          </div>
          <p className="absolute bottom-8 left-16 text-xs text-white/50">
            (c) 2026 InvenSmart Prototype — data dummy, bukan sistem produksi.
          </p>
        </div>
      </div>
    </div>
  )
}
