import { Outlet, useLocation } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { Topbar } from "./Topbar"
import { AiAssistantWidget } from "@/components/AiAssistantWidget"

const titleMap: Record<string, string> = {
  "/dashboard": "Dashboard Forecasting",
  "/command-center": "Smart Forecasting",
  "/rekomendasi": "Rekomendasi Kirim & Rencana Produksi",
  "/form-spg": "Form Input SPG",
  "/form-checker": "Form Verifikasi Checker",
  "/master-data": "Master Data",
  "/log-aktivitas": "Log Aktivitas",
  "/asumsi": "Asumsi Sistem",
}

export function AppShell() {
  const location = useLocation()
  const title = titleMap[location.pathname] ?? "InvenSmart"

  return (
    <div className="flex h-dvh w-full bg-muted/30">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} />
        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      <AiAssistantWidget />
    </div>
  )
}
