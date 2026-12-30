import { ArrowLeft, LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"

export function MobileShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-dvh justify-center bg-muted/40 py-6">
      <div className="flex w-full max-w-sm flex-col rounded-[2rem] border border-border bg-card shadow-xl md:my-4">
        <div className="flex items-center gap-2 rounded-t-[2rem] bg-brand px-4 py-4 text-white">
          <button
            onClick={() => navigate(-1)}
            aria-label="Kembali"
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex-1">
            <div className="text-sm font-semibold">{title}</div>
            {subtitle && <div className="text-[11px] text-white/80">{subtitle}</div>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-white hover:bg-white/10 hover:text-white"
            onClick={() => {
              logout()
              navigate("/login")
            }}
          >
            <LogOut className="size-4" />
          </Button>
        </div>
        <div className="flex-1 space-y-4 p-4">{children}</div>
      </div>
    </div>
  )
}
