import * as React from "react"
import { MapPin, Camera, Eye, RotateCcw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconActionButton } from "@/components/ui/icon-action-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { activityLogs, type ActivityLog } from "@/data/activityLog"

const ALL = "__all__"

export default function ActivityLogPage() {
  const [search, setSearch] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState(ALL)
  const [statusFilter, setStatusFilter] = React.useState(ALL)
  const [detail, setDetail] = React.useState<ActivityLog | null>(null)

  const roles = React.useMemo(
    () => Array.from(new Set(activityLogs.map((l) => l.role))),
    []
  )

  const filtered = activityLogs.filter((l) => {
    if (roleFilter !== ALL && l.role !== roleFilter) return false
    if (statusFilter !== ALL && l.status !== statusFilter) return false
    if (search && !`${l.actor} ${l.role} ${l.storeCode} ${l.action}`.toLowerCase().includes(search.toLowerCase()))
      return false
    return true
  })

  const rejectedCount = activityLogs.filter((l) => l.status === "ditolak").length

  function resetFilter() {
    setSearch("")
    setRoleFilter(ALL)
    setStatusFilter(ALL)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Total Entri Log</p>
            <p className="mt-1 text-2xl font-bold">{activityLogs.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Ditolak (di luar radius)</p>
            <p className="mt-1 text-2xl font-bold text-destructive">{rejectedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-xs font-medium text-muted-foreground">Radius Izin GPS</p>
            <p className="mt-1 text-2xl font-bold">100 m</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Log Aktivitas — Waktu &amp; Lokasi Input</CardTitle>
            <CardDescription>
              Setiap submit SPG/Checker dicatat beserta jarak dari koordinat toko tujuan.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              placeholder="Cari nama / peran / toko / aksi..."
              className="h-9 w-56"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="h-9 w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Semua Peran</SelectItem>
                {roles.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Semua Status</SelectItem>
                <SelectItem value="sukses">Sukses</SelectItem>
                <SelectItem value="ditolak">Ditolak</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={resetFilter}>
              <RotateCcw className="size-3.5" /> Reset Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Waktu</TableHead>
                <TableHead>Aktor</TableHead>
                <TableHead>Peran</TableHead>
                <TableHead>Toko</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Jarak dari Toko</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    Tidak ada log yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((l) => (
                <TableRow key={l.id} className={l.status === "ditolak" ? "bg-destructive/5" : undefined}>
                  <TableCell>
                    <IconActionButton title="Lihat detail" onClick={() => setDetail(l)}>
                      <Eye className="size-4" />
                    </IconActionButton>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(l.timestamp).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell className="font-medium">{l.actor}</TableCell>
                  <TableCell>{l.role}</TableCell>
                  <TableCell>{l.storeCode}</TableCell>
                  <TableCell>{l.action}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 text-xs">
                      <MapPin className="size-3 text-muted-foreground" />
                      {l.distanceFromStoreM >= 1000
                        ? `${(l.distanceFromStoreM / 1000).toFixed(2)} km`
                        : `${l.distanceFromStoreM} m`}
                    </span>
                  </TableCell>
                  <TableCell>
                    {l.status === "sukses" ? (
                      <Badge variant="green">Sukses</Badge>
                    ) : (
                      <Badge variant="red">Ditolak</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Log — {detail?.id}</DialogTitle>
            <DialogDescription>{detail?.action}</DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <DetailField label="Aktor" value={detail.actor} />
                <DetailField label="Peran" value={detail.role} />
                <DetailField label="Toko" value={detail.storeCode} />
                <DetailField
                  label="Waktu"
                  value={new Date(detail.timestamp).toLocaleString("id-ID", {
                    dateStyle: "full",
                    timeStyle: "medium",
                  })}
                />
                <DetailField label="Koordinat" value={`${detail.lat.toFixed(4)}, ${detail.lng.toFixed(4)}`} />
                <DetailField
                  label="Jarak dari toko"
                  value={
                    detail.distanceFromStoreM >= 1000
                      ? `${(detail.distanceFromStoreM / 1000).toFixed(2)} km`
                      : `${detail.distanceFromStoreM} m`
                  }
                />
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Status</p>
                {detail.status === "sukses" ? (
                  <Badge variant="green">Sukses</Badge>
                ) : (
                  <Badge variant="red">Ditolak</Badge>
                )}
              </div>

              {detail.note && (
                <p className="rounded-lg bg-destructive/5 p-3 text-xs text-destructive">{detail.note}</p>
              )}

              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">Foto saat submit</p>
                {detail.hasPhoto ? (
                  <div className="flex items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-4">
                    <div className="flex size-14 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <Camera className="size-6" />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">foto-rak-{detail.storeCode.toLowerCase()}.jpg</p>
                      <p>Placeholder foto dummy — prototype tidak menyimpan foto asli.</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Aksi ini tidak menyertakan foto.</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
