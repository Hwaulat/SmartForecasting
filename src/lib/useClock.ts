import * as React from "react"

// Jam live di header — persis app asli (§5.2 design-system.md): HH:MM:SS,
// update tiap detik, baris kedua tanggal lengkap "Thursday, December 17, 2026".
export function useClock() {
  const [now, setNow] = React.useState(() => new Date())

  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const time = now.toLocaleTimeString("en-GB", { hour12: false })
  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return { time, date }
}
