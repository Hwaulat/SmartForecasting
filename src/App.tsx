import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "sonner"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { UiProvider } from "@/context/UiContext"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { AppShell } from "@/components/layout/AppShell"
import LoginPage from "@/pages/LoginPage"
import DashboardPage from "@/pages/DashboardPage"
import CommandCenterPage from "@/pages/CommandCenterPage"
import RekomendasiPage from "@/pages/RekomendasiPage"
import MasterDataPage from "@/pages/MasterDataPage"
import ActivityLogPage from "@/pages/ActivityLogPage"
import AsumsiPage from "@/pages/AsumsiPage"
import FormSPGPage from "@/pages/spg/FormSPGPage"
import FormCheckerPage from "@/pages/checker/FormCheckerPage"

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  const home: Record<string, string> = {
    manajemen: "/dashboard",
    admin: "/dashboard",
    spg: "/form-spg",
    checker: "/form-checker",
  }
  return <Navigate to={home[user.role] ?? "/login"} replace />
}

export default function App() {
  return (
    <UiProvider>
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" richColors />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/form-spg"
            element={
              <ProtectedRoute roles={["spg", "admin"]}>
                <FormSPGPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/form-checker"
            element={
              <ProtectedRoute roles={["checker", "admin"]}>
                <FormCheckerPage />
              </ProtectedRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={["manajemen", "admin"]}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/command-center"
              element={
                <ProtectedRoute roles={["manajemen", "admin"]}>
                  <CommandCenterPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rekomendasi"
              element={
                <ProtectedRoute roles={["manajemen", "admin"]}>
                  <RekomendasiPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/master-data"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <MasterDataPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/log-aktivitas"
              element={
                <ProtectedRoute roles={["manajemen", "admin"]}>
                  <ActivityLogPage />
                </ProtectedRoute>
              }
            />
            <Route path="/asumsi" element={<AsumsiPage />} />
          </Route>

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </UiProvider>
  )
}
