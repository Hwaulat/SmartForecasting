import { LogOut, User as UserIcon, Bell, Moon, Sun, PanelLeft, Menu } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useUi } from "@/context/UiContext"
import { roleLabels } from "@/data/users"
import { useClock } from "@/lib/useClock"
import { useNavigate } from "react-router-dom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Topbar({ title }: { title: string }) {
  const { user, logout } = useAuth()
  const { collapsed, toggleCollapsed, dark, toggleDark, toggleMobileNav } = useUi()
  const { time, date } = useClock()
  const navigate = useNavigate()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-3 shadow-sm sm:px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          onClick={toggleMobileNav}
          aria-label="Buka menu navigasi"
          className="inline-flex rounded-lg p-2 text-muted-foreground hover:bg-accent md:hidden"
        >
          <Menu className="size-4" />
        </button>
        <button
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="hidden rounded-lg p-2 text-muted-foreground hover:bg-accent md:inline-flex"
        >
          <PanelLeft className="size-4" />
        </button>
        <h1 className="truncate text-sm font-semibold sm:text-base md:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={toggleDark}
          aria-label={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent"
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>

        <div className="hidden text-right leading-tight sm:block">
          <div className="text-sm font-bold tabular-nums">{time}</div>
          <div className="text-[11px] text-muted-foreground">{date}</div>
        </div>

        <button
          aria-label="Notifications"
          className="relative rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Bell className="size-4" />
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--notif-badge)] px-1 text-[10px] font-semibold text-white">
            9+
          </span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1.5 outline-none hover:bg-accent">
            <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-brand text-white">
              <UserIcon className="size-4" />
            </div>
            <div className="hidden text-left sm:block">
              <div className="text-sm font-medium leading-tight">{user?.name}</div>
              <div className="text-xs leading-tight text-muted-foreground">
                {user ? roleLabels[user.role] : ""}
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                logout()
                navigate("/login")
              }}
            >
              <LogOut className="size-4" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
