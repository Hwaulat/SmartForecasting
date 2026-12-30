import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Sparkles,
  TruckElectric,
  Store,
  Boxes,
  Smartphone,
  ScanLine,
  History,
  HelpCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import { useUi } from "@/context/UiContext"
import type { Role } from "@/data/users"

type NavItem = {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles: Role[]
}

type Section = {
  label: string
  items: NavItem[]
}

const sections: Section[] = [
  {
    label: "Core Functions",
    items: [
      { to: "/dashboard", label: "Dashboard Forecasting", icon: LayoutDashboard, roles: ["manajemen", "admin"] },
      { to: "/command-center", label: "Smart Forecasting", icon: Sparkles, roles: ["manajemen", "admin"] },
      { to: "/rekomendasi", label: "Rekomendasi & Produksi", icon: TruckElectric, roles: ["manajemen", "admin"] },
      { to: "/form-spg", label: "Form SPG", icon: Smartphone, roles: ["spg", "admin"] },
      { to: "/form-checker", label: "Form Checker", icon: ScanLine, roles: ["checker", "admin"] },
    ],
  },
  {
    label: "Report & Documentation",
    items: [
      { to: "/log-aktivitas", label: "Log Aktivitas", icon: History, roles: ["manajemen", "admin"] },
      { to: "/asumsi", label: "Asumsi", icon: HelpCircle, roles: ["manajemen", "admin", "spg", "checker"] },
    ],
  },
  {
    label: "Setup System",
    items: [{ to: "/master-data", label: "Master Data", icon: Store, roles: ["admin"] }],
  },
]

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate?: () => void
}) {
  const { user } = useAuth()

  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-2 px-5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-brand">
          <Boxes className="size-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-bold text-white">InvenSmart</div>
            <div className="truncate text-[11px] text-sidebar-foreground">Supermarket Suite</div>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4 scrollbar-thin">
        {sections.map((section) => {
          const items = section.items.filter((i) => user && i.roles.includes(user.role))
          if (items.length === 0) return null
          return (
            <div key={section.label}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-wider text-sidebar-foreground/60 uppercase">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
                        collapsed && "justify-center px-0",
                        isActive && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary"
                      )
                    }
                  >
                    <item.icon className="size-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          )
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-2 px-5 py-4 text-[11px] text-sidebar-foreground/70">
        <span className="size-1.5 shrink-0 rounded-full bg-success" />
        {!collapsed && (
          <span>
            System Online <span className="opacity-60">&middot; v0.1.0 (proto)</span>
          </span>
        )}
      </div>
    </>
  )
}

export function Sidebar() {
  const { collapsed, mobileNavOpen, closeMobileNav } = useUi()

  return (
    <>
      {/* Desktop sidebar — statis, bisa diciutkan ke mode ikon */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col bg-sidebar transition-[width] duration-200 md:flex",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      {/* Mobile sidebar — drawer, dibuka dari tombol hamburger di header */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeMobileNav}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-sidebar shadow-xl">
            <SidebarContent collapsed={false} onNavigate={closeMobileNav} />
          </aside>
        </div>
      )}
    </>
  )
}
