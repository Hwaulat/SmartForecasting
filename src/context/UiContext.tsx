import * as React from "react"

type UiContextValue = {
  collapsed: boolean
  toggleCollapsed: () => void
  dark: boolean
  toggleDark: () => void
  mobileNavOpen: boolean
  openMobileNav: () => void
  closeMobileNav: () => void
  toggleMobileNav: () => void
}

const UiContext = React.createContext<UiContextValue | null>(null)

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false)
  const [dark, setDark] = React.useState(false)
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  const value = React.useMemo(
    () => ({
      collapsed,
      toggleCollapsed: () => setCollapsed((c) => !c),
      dark,
      toggleDark: () => setDark((d) => !d),
      mobileNavOpen,
      openMobileNav: () => setMobileNavOpen(true),
      closeMobileNav: () => setMobileNavOpen(false),
      toggleMobileNav: () => setMobileNavOpen((o) => !o),
    }),
    [collapsed, dark, mobileNavOpen]
  )

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>
}

export function useUi() {
  const ctx = React.useContext(UiContext)
  if (!ctx) throw new Error("useUi must be used within UiProvider")
  return ctx
}
