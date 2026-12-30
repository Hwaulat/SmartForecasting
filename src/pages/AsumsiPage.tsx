import { HelpCircle, AlertTriangle, MessageCircleQuestion, Palette } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const questionsForClient = [
  "Apakah mapping KH355 = Kelahi Satuan = KHB3 dan HAMPERS = Hydroglow Package sudah benar? Kami belum bisa mengonfirmasi ini dari dokumen manapun.",
  "Radius GPS 100 m — apakah ini angka final, atau berbeda per toko (mis. mall besar vs toko kecil)?",
  "Shift SPG: apakah selalu 2 shift (Awal/Akhir) di semua toko, atau ada toko dengan 1 shift saja?",
  "Apakah form SPG & Checker dipakai di seluruh ±100 toko target, atau hanya sebagian (mis. hanya Foodhall, tidak Dept Store)?",
  "Definisi urgent (sisa stok < 15% forecast) — apakah threshold ini sudah final atau masih bisa diubah per kategori produk?",
  "Untuk Rencana Produksi: apakah buffer 5% berlaku sama untuk semua SKU, atau berbeda tergantung masa simpan/kategori?",
  "Apakah dibutuhkan approval berjenjang untuk rekomendasi kirim (mis. SPV lalu Manajer), atau cukup satu level approve seperti di prototype ini?",
]

const visualStyleNotes = [
  "Warna brand biru #1F5AA6 (tombol utama, item sidebar aktif, link) — diambil persis dari tombol Sign In JFE MMS, bukan token --primary shadcn default.",
  "Sidebar navy gelap #0d1b2e dengan section group (Core Functions / Report & Documentation / Setup System), bisa di-collapse ke mode ikon saja.",
  "Header dengan jam digital live, lonceng notifikasi, toggle dark/light mode — semua direplikasi dari capture langsung dashboard asli (lihat design-system.md §5).",
  "Badge status dua-nada (bg terang shade-50 + teks shade-700/800) — warnanya mengikuti konteks modul, bukan satu warna generik per kata (mis. 'Open' bisa biru atau hijau tergantung modul).",
  "Tabel: kolom Action di paling kiri berisi ikon ghost bulat (lihat/edit/hapus/setujui), pagination 'Rows per page · a–b of total' di footer.",
  "Font Open Sans, radius dasar 10px, shadow halus — konsisten di semua card, button, dan dialog.",
]

type AsumsiItem = {
  title: string
  detail: string
  status: "final" | "tebakan"
}

const asumsiList: AsumsiItem[] = [
  {
    title: "Cakupan toko contoh",
    detail:
      "Prototype memakai ±30 toko contoh (kode gaya DSAS/DFISA/DFMA/FHPI/FHSC/FHPIM/FHPS/FHGI, dst.) dari target cakupan produksi ±100 toko. Data toko, koordinat, dan volume forecast adalah dummy.",
    status: "final",
  },
  {
    title: "Radius GPS",
    detail:
      "Input SPG/Checker dianggap valid jika lokasi GPS berada dalam radius 100 m dari koordinat toko tujuan. Di luar radius ini, submit ditolak dengan pesan jarak aktual (lihat Form SPG & Log Aktivitas).",
    status: "final",
  },
  {
    title: "Definisi status Urgent",
    detail:
      "Kombinasi toko + SKU ditandai Urgent jika sisa stok layak jual hari ini kurang dari 15% dari angka forecast hari ini.",
    status: "final",
  },
  {
    title: "Rumus Rekomendasi Kirim",
    detail: "Rekomendasi kirim = forecast hari ini − sisa stok layak jual hari ini (dibatasi minimum 0).",
    status: "final",
  },
  {
    title: "Masa simpan produk",
    detail:
      "Produk fresh/snack pada forecasting ini diasumsikan memiliki masa simpan 3 hari sejak tanggal produksi, sehingga form SPG mencatat stok terpisah per 2 tanggal expired aktif.",
    status: "final",
  },
  {
    title: "Rumus Rencana Produksi",
    detail:
      "Rencana produksi per SKU = total rekomendasi kirim ke seluruh toko + buffer 5% untuk mengantisipasi selisih pengiriman/retur.",
    status: "final",
  },
  {
    title: "Periode minggu berjalan",
    detail:
      "Satu periode minggu forecasting berjalan dari hari Sabtu sampai Sabtu berikutnya (8 kolom hari + Grand Total), mengikuti pola file \"Estimasi PO Foodhall week 17 2026\".",
    status: "final",
  },
  {
    title: "Mapping KH355 = Kelahi Satuan = KHB3",
    detail:
      "Kode SKU forecast \"KH355\" diasumsikan sama dengan produk \"Kelahi Satuan\" pada laporan SPG, dan kode singkat \"KHB3\" pada form Checker. Mapping ini MASIH TEBAKAN berdasarkan pola penamaan, belum dikonfirmasi ke pihak terkait.",
    status: "tebakan",
  },
  {
    title: "Mapping HAMPERS = Hydroglow Package",
    detail:
      "Kode SKU forecast \"HAMPERS\" diasumsikan sama dengan produk bundling \"Hydroglow Package\" pada laporan SPG. Mapping ini juga MASIH TEBAKAN, belum dikonfirmasi.",
    status: "tebakan",
  },
]

export default function AsumsiPage() {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="size-4 text-brand" />
            Asumsi yang Dipakai dalam Prototype Ini
          </CardTitle>
          <CardDescription>
            Semua asumsi di bawah dipakai untuk menghasilkan data dummy dan logika perhitungan di prototype.
            Butuh konfirmasi lebih lanjut sebelum dipakai untuk sistem produksi.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pb-5">
          {asumsiList.map((a) => (
            <div key={a.title} className="rounded-lg border border-border p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{a.title}</p>
                {a.status === "tebakan" ? (
                  <Badge variant="amber" className="shrink-0">
                    <AlertTriangle className="size-3" /> Masih Tebakan
                  </Badge>
                ) : (
                  <Badge variant="green" className="shrink-0">
                    Dipakai Konsisten
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{a.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Catatan Design System</CardTitle>
          <CardDescription>Acuan visual &amp; keterbatasannya</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 pb-5 text-sm text-muted-foreground">
          <p>
            Token warna, tipografi, radius, shadow, dan warna brand (<code className="rounded bg-muted px-1">#1F5AA6</code>)
            pada prototype ini diambil langsung dari{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">design-system-jfe-mms/design-system.md</code>.
          </p>
          <p>
            Update 2026-12-17: setelah mendapat akses login test ke
            <code className="rounded bg-muted px-1 py-0.5 text-xs"> jfe-mms.dev.ragdalion.com</code>, halaman
            dashboard/trouble-report asli berhasil didokumentasikan penuh secara read-only (§5 di
            <code className="rounded bg-muted px-1 py-0.5 text-xs"> design-system.md</code>). Prototype ini sudah
            disesuaikan: sidebar navy gelap (<code className="rounded bg-muted px-1">#0d1b2e</code>) dengan item aktif
            biru brand, header dengan jam live + lonceng notifikasi + toggle dark mode, badge status dua-nada per
            kolom (bukan satu warna generik), kolom Action dengan ikon ghost (lihat/edit/hapus), dan pagination
            "Rows per page · a–b of total" — semua meniru pola nyata dari capture tersebut, bukan konvensi
            shadcn/ui generik lagi.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircleQuestion className="size-4 text-brand" />
            Pertanyaan untuk Klien
          </CardTitle>
          <CardDescription>
            Hal-hal yang perlu dikonfirmasi ke pihak Foodhall/Ragdalion sebelum prototype ini dikembangkan jadi
            sistem produksi.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-5">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground marker:font-semibold marker:text-foreground">
            {questionsForClient.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="size-4 text-brand" />
            Gaya Visual
          </CardTitle>
          <CardDescription>Ringkasan keputusan desain pada prototype ini</CardDescription>
        </CardHeader>
        <CardContent className="pb-5">
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {visualStyleNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
