import * as React from "react"
import { toast } from "sonner"
import { Plus, Search, Eye, Pencil, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { IconActionButton } from "@/components/ui/icon-action-button"
import { TablePagination } from "@/components/ui/table-pagination"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { stores as initialStores, type Store } from "@/data/stores"
import { skus as initialSkus, skuByCode, type Sku } from "@/data/skus"
import { users as initialUsers, roleLabels, type AppUser, type Role } from "@/data/users"

export default function MasterDataPage() {
  return (
    <Tabs defaultValue="toko" className="space-y-4">
      <TabsList>
        <TabsTrigger value="toko">Master Toko</TabsTrigger>
        <TabsTrigger value="user">Master User</TabsTrigger>
        <TabsTrigger value="sku">Master SKU</TabsTrigger>
      </TabsList>

      <TabsContent value="toko">
        <StoreTab />
      </TabsContent>

      <TabsContent value="user">
        <UserTab />
      </TabsContent>

      <TabsContent value="sku">
        <SkuTab />
      </TabsContent>
    </Tabs>
  )
}

// ---------------------------------------------------------------------------
// Master Toko
// ---------------------------------------------------------------------------

type StoreForm = {
  code: string
  name: string
  city: string
  radiusM: string
  skuCodes: string[]
}

const allSkuCodes = initialSkus.map((s) => s.code)
const emptyStoreForm = (): StoreForm => ({
  code: "",
  name: "",
  city: "",
  radiusM: "100",
  skuCodes: allSkuCodes,
})

function StoreTab() {
  const [list, setList] = React.useState<Store[]>(initialStores)
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [formOpen, setFormOpen] = React.useState(false)
  const [formMode, setFormMode] = React.useState<"add" | "edit">("add")
  const [editingCode, setEditingCode] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<StoreForm>(emptyStoreForm())
  const [formSkuSearch, setFormSkuSearch] = React.useState("")

  const [detail, setDetail] = React.useState<Store | null>(null)
  const [detailSkuSearch, setDetailSkuSearch] = React.useState("")
  const [deleteTarget, setDeleteTarget] = React.useState<Store | null>(null)

  const filtered = list.filter((s) =>
    `${s.code} ${s.name} ${s.city}`.toLowerCase().includes(search.toLowerCase())
  )

  React.useEffect(() => {
    setPage(1)
  }, [search, pageSize])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  function openAdd() {
    setFormMode("add")
    setEditingCode(null)
    setForm(emptyStoreForm())
    setFormSkuSearch("")
    setFormOpen(true)
  }

  function openEdit(s: Store) {
    setFormMode("edit")
    setEditingCode(s.code)
    setForm({
      code: s.code,
      name: s.name,
      city: s.city,
      radiusM: String(s.radiusM),
      skuCodes: s.skuCodes,
    })
    setFormSkuSearch("")
    setFormOpen(true)
  }

  function openDetail(s: Store) {
    setDetailSkuSearch("")
    setDetail(s)
  }

  function toggleFormSku(skuCode: string) {
    setForm((f) => {
      const exists = f.skuCodes.includes(skuCode)
      return {
        ...f,
        skuCodes: exists
          ? f.skuCodes.filter((c) => c !== skuCode)
          : [...f.skuCodes, skuCode],
      }
    })
  }

  function save() {
    if (!form.code.trim() || !form.name.trim() || !form.city.trim()) {
      toast.error("Kode, nama, dan kota wajib diisi.")
      return
    }
    const radiusM = Number(form.radiusM) || 100
    if (formMode === "add") {
      if (list.some((s) => s.code.toLowerCase() === form.code.trim().toLowerCase())) {
        toast.error(`Kode toko "${form.code}" sudah dipakai.`)
        return
      }
      const newStore: Store = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        city: form.city.trim(),
        lat: -6.2 + (Math.random() - 0.5) * 0.2,
        lng: 106.8 + (Math.random() - 0.5) * 0.2,
        radiusM,
        skuCodes: form.skuCodes,
      }
      setList((prev) => [newStore, ...prev])
      toast.success(`Toko ${newStore.code} berhasil ditambahkan.`)
    } else if (editingCode) {
      setList((prev) =>
        prev.map((s) =>
          s.code === editingCode
            ? {
                ...s,
                name: form.name.trim(),
                city: form.city.trim(),
                radiusM,
                skuCodes: form.skuCodes,
              }
            : s
        )
      )
      toast.success(`Toko ${editingCode} berhasil diperbarui.`)
    }
    setFormOpen(false)
  }

  function remove(s: Store) {
    setList((prev) => prev.filter((x) => x.code !== s.code))
    toast.success(`Toko ${s.code} dihapus.`)
  }

  const filteredFormSkus = initialSkus.filter((sku) =>
    `${sku.code} ${sku.shortCode} ${sku.productName} ${sku.category}`
      .toLowerCase()
      .includes(formSkuSearch.toLowerCase())
  )

  const filteredDetailSkus = (detail?.skuCodes ?? []).filter((code) => {
    const sku = skuByCode(code)
    const haystack = `${code} ${sku?.shortCode ?? ""} ${sku?.productName ?? ""} ${sku?.category ?? ""}`
    return haystack.toLowerCase().includes(detailSkuSearch.toLowerCase())
  })

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>Master Data Toko</CardTitle>
          <CardDescription>
            {list.length} toko dummy ditampilkan — cakupan target produksi ±100 toko (lihat Asumsi).
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari kode / nama / kota..."
              className="h-9 w-full pl-8 sm:w-56"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button size="sm" variant="brand" onClick={openAdd}>
            <Plus className="size-3.5" /> Tambah Toko
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pb-5">
        <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Toko</TableHead>
                <TableHead>Kota</TableHead>
                <TableHead>Daftar SKU / Produk</TableHead>
                <TableHead>Koordinat</TableHead>
                <TableHead className="text-right">Radius GPS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                    Tidak ada toko yang cocok.
                  </TableCell>
                </TableRow>
              )}
              {paged.map((s) => (
                <TableRow key={s.code}>
                  <TableCell>
                    <div className="flex gap-1.5">
                      <IconActionButton title="Lihat" onClick={() => openDetail(s)}>
                        <Eye className="size-4" />
                      </IconActionButton>
                      <IconActionButton title="Edit" onClick={() => openEdit(s)}>
                        <Pencil className="size-4" />
                      </IconActionButton>
                      <IconActionButton title="Hapus" onClick={() => setDeleteTarget(s)}>
                        <Trash2 className="size-4" />
                      </IconActionButton>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{s.code}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell className="text-muted-foreground">{s.city}</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => openDetail(s)}
                      className="inline-flex flex-wrap items-center gap-1.5 text-left hover:opacity-80"
                      title="Klik untuk melihat daftar SKU di toko ini"
                    >
                      <Badge variant="blue">{s.skuCodes.length} SKU</Badge>
                      {s.skuCodes.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {s.skuCodes.slice(0, 2).join(", ")}
                          {s.skuCodes.length > 2 ? ` +${s.skuCodes.length - 2}` : ""}
                        </span>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {s.lat.toFixed(4)}, {s.lng.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-right">{s.radiusM} m</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <TablePagination
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </CardContent>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formMode === "add" ? "Tambah Toko" : `Edit Toko ${editingCode}`}</DialogTitle>
            <DialogDescription>Data dummy, hanya tersimpan selama sesi ini.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Kode Toko</Label>
                <Input
                  value={form.code}
                  disabled={formMode === "edit"}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  placeholder="cth. FHXX"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Kota</Label>
                <Input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Nama Toko</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Radius GPS (m)</Label>
                <Input
                  type="number"
                  value={form.radiusM}
                  onChange={(e) => setForm((f) => ({ ...f, radiusM: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Daftar SKU / Produk ({form.skuCodes.length}/{initialSkus.length})</Label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, skuCodes: allSkuCodes }))}
                    className="font-medium text-brand hover:underline"
                  >
                    Pilih Semua
                  </button>
                  <span className="text-muted-foreground">·</span>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, skuCodes: [] }))}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari kode SKU, nama produk, atau kategori..."
                  className="h-8 pl-8 text-xs"
                  value={formSkuSearch}
                  onChange={(e) => setFormSkuSearch(e.target.value)}
                />
              </div>
              <div className="max-h-52 overflow-y-auto rounded-lg border border-border scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 text-center">Pilih</TableHead>
                      <TableHead>Kode SKU</TableHead>
                      <TableHead>Singkat</TableHead>
                      <TableHead>Nama Produk</TableHead>
                      <TableHead>Kategori</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFormSkus.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="py-6 text-center text-xs text-muted-foreground">
                          Tidak ada SKU yang cocok.
                        </TableCell>
                      </TableRow>
                    )}
                    {filteredFormSkus.map((sku) => {
                      const checked = form.skuCodes.includes(sku.code)
                      return (
                        <TableRow
                          key={sku.code}
                          onClick={() => toggleFormSku(sku.code)}
                          className="cursor-pointer"
                        >
                          <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFormSku(sku.code)}
                              aria-label={`Pilih ${sku.code}`}
                              className="size-3.5 cursor-pointer rounded border-border accent-brand"
                            />
                          </TableCell>
                          <TableCell className="font-medium text-xs">{sku.code}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{sku.shortCode}</TableCell>
                          <TableCell className="text-xs">{sku.productName}</TableCell>
                          <TableCell>
                            <Badge variant={sku.category === "Bundling" ? "purple" : "cyan"}>
                              {sku.category}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button variant="brand" onClick={save}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Toko — {detail?.code}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <DetailField label="Kode" value={detail.code} />
                <DetailField label="Nama" value={detail.name} />
                <DetailField label="Kota" value={detail.city} />
                <DetailField label="Radius GPS" value={`${detail.radiusM} m`} />
                <DetailField label="Latitude" value={detail.lat.toFixed(6)} />
                <DetailField label="Longitude" value={detail.lng.toFixed(6)} />
              </div>
              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Daftar SKU / Produk di Toko Ini
                  </div>
                  <Badge variant="blue">{detail.skuCodes.length} SKU</Badge>
                </div>
                {detail.skuCodes.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
                    Belum ada SKU yang terdaftar di toko ini.
                  </p>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Cari kode SKU, nama produk, atau kategori..."
                        className="h-8 pl-8 text-xs"
                        value={detailSkuSearch}
                        onChange={(e) => setDetailSkuSearch(e.target.value)}
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto rounded-lg border border-border scrollbar-thin">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Kode SKU</TableHead>
                            <TableHead>Singkat</TableHead>
                            <TableHead>Nama Produk</TableHead>
                            <TableHead>Kategori</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredDetailSkus.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={4} className="py-6 text-center text-xs text-muted-foreground">
                                Tidak ada SKU yang cocok.
                              </TableCell>
                            </TableRow>
                          )}
                          {filteredDetailSkus.map((code) => {
                            const sku = skuByCode(code)
                            return (
                              <TableRow key={code}>
                                <TableCell className="font-medium text-xs">{code}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                  {sku?.shortCode ?? "-"}
                                </TableCell>
                                <TableCell className="text-xs">
                                  {sku?.productName ?? "SKU tidak ditemukan"}
                                </TableCell>
                                <TableCell>
                                  {sku && (
                                    <Badge variant={sku.category === "Bundling" ? "purple" : "cyan"}>
                                      {sku.category}
                                    </Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus toko ${deleteTarget?.code}?`}
        description="Aksi ini tidak bisa dibatalkan (data dummy, hanya memengaruhi sesi ini)."
        confirmLabel="Hapus"
        destructive
        onConfirm={() => deleteTarget && remove(deleteTarget)}
      />
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Master User
// ---------------------------------------------------------------------------

type UserForm = { name: string; username: string; role: Role; storeCode: string }

const emptyUserForm = (): UserForm => ({ name: "", username: "", role: "spg", storeCode: "" })

function UserTab() {
  const [list, setList] = React.useState<AppUser[]>(initialUsers)
  const [formOpen, setFormOpen] = React.useState(false)
  const [formMode, setFormMode] = React.useState<"add" | "edit">("add")
  const [editingUsername, setEditingUsername] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<UserForm>(emptyUserForm())
  const [detail, setDetail] = React.useState<AppUser | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<AppUser | null>(null)

  function openAdd() {
    setFormMode("add")
    setEditingUsername(null)
    setForm(emptyUserForm())
    setFormOpen(true)
  }

  function openEdit(u: AppUser) {
    setFormMode("edit")
    setEditingUsername(u.username)
    setForm({ name: u.name, username: u.username, role: u.role, storeCode: u.storeCode ?? "" })
    setFormOpen(true)
  }

  function save() {
    if (!form.name.trim() || !form.username.trim()) {
      toast.error("Nama dan username wajib diisi.")
      return
    }
    if (formMode === "add") {
      if (list.some((u) => u.username === form.username.trim())) {
        toast.error(`Username "${form.username}" sudah dipakai.`)
        return
      }
      const newUser: AppUser = {
        name: form.name.trim(),
        username: form.username.trim(),
        password: "demo123",
        role: form.role,
        storeCode: form.storeCode || undefined,
      }
      setList((prev) => [newUser, ...prev])
      toast.success(`User ${newUser.username} berhasil ditambahkan (password default: demo123).`)
    } else if (editingUsername) {
      setList((prev) =>
        prev.map((u) =>
          u.username === editingUsername
            ? { ...u, name: form.name.trim(), role: form.role, storeCode: form.storeCode || undefined }
            : u
        )
      )
      toast.success(`User ${editingUsername} berhasil diperbarui.`)
    }
    setFormOpen(false)
  }

  function remove(u: AppUser) {
    setList((prev) => prev.filter((x) => x.username !== u.username))
    toast.success(`User ${u.username} dihapus.`)
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>Master Data User</CardTitle>
          <CardDescription>Akun demo per peran — password seragam untuk kebutuhan prototype.</CardDescription>
        </div>
        <Button size="sm" variant="brand" onClick={openAdd}>
          <Plus className="size-3.5" /> Tambah User
        </Button>
      </CardHeader>
      <CardContent className="pb-5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead>Toko Ditugaskan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((u) => (
              <TableRow key={u.username}>
                <TableCell>
                  <div className="flex gap-1.5">
                    <IconActionButton title="Lihat" onClick={() => setDetail(u)}>
                      <Eye className="size-4" />
                    </IconActionButton>
                    <IconActionButton title="Edit" onClick={() => openEdit(u)}>
                      <Pencil className="size-4" />
                    </IconActionButton>
                    <IconActionButton title="Hapus" onClick={() => setDeleteTarget(u)}>
                      <Trash2 className="size-4" />
                    </IconActionButton>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="text-muted-foreground">{u.username}</TableCell>
                <TableCell>
                  <Badge variant="blue">{roleLabels[u.role]}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{u.storeCode ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formMode === "add" ? "Tambah User" : `Edit User ${editingUsername}`}</DialogTitle>
            <DialogDescription>Data dummy, hanya tersimpan selama sesi ini.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nama</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Username</Label>
              <Input
                value={form.username}
                disabled={formMode === "edit"}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Peran</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v as Role }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(roleLabels) as Role[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      {roleLabels[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(form.role === "spg" || form.role === "checker") && (
              <div className="space-y-1.5">
                <Label>Toko Ditugaskan</Label>
                <Input
                  value={form.storeCode}
                  onChange={(e) => setForm((f) => ({ ...f, storeCode: e.target.value.toUpperCase() }))}
                  placeholder="cth. FHPI"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button variant="brand" onClick={save}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail User — {detail?.username}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <DetailField label="Nama" value={detail.name} />
              <DetailField label="Username" value={detail.username} />
              <DetailField label="Peran" value={roleLabels[detail.role]} />
              <DetailField label="Toko" value={detail.storeCode ?? "—"} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus user ${deleteTarget?.username}?`}
        description="Aksi ini tidak bisa dibatalkan (data dummy, hanya memengaruhi sesi ini)."
        confirmLabel="Hapus"
        destructive
        onConfirm={() => deleteTarget && remove(deleteTarget)}
      />
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Master SKU
// ---------------------------------------------------------------------------

type SkuForm = {
  code: string
  shortCode: string
  productName: string
  category: string
  shelfLifeDays: string
}

const emptySkuForm = (): SkuForm => ({
  code: "",
  shortCode: "",
  productName: "",
  category: "",
  shelfLifeDays: "3",
})

function SkuTab() {
  const [list, setList] = React.useState<Sku[]>(initialSkus)
  const [formOpen, setFormOpen] = React.useState(false)
  const [formMode, setFormMode] = React.useState<"add" | "edit">("add")
  const [editingCode, setEditingCode] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<SkuForm>(emptySkuForm())
  const [detail, setDetail] = React.useState<Sku | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Sku | null>(null)

  function openAdd() {
    setFormMode("add")
    setEditingCode(null)
    setForm(emptySkuForm())
    setFormOpen(true)
  }

  function openEdit(s: Sku) {
    setFormMode("edit")
    setEditingCode(s.code)
    setForm({
      code: s.code,
      shortCode: s.shortCode,
      productName: s.productName,
      category: s.category,
      shelfLifeDays: String(s.shelfLifeDays),
    })
    setFormOpen(true)
  }

  function save() {
    if (!form.code.trim() || !form.shortCode.trim() || !form.productName.trim()) {
      toast.error("Kode forecast, kode checker, dan nama produk wajib diisi.")
      return
    }
    const shelfLifeDays = Number(form.shelfLifeDays) || 3
    if (formMode === "add") {
      if (list.some((s) => s.code.toLowerCase() === form.code.trim().toLowerCase())) {
        toast.error(`Kode SKU "${form.code}" sudah dipakai.`)
        return
      }
      const newSku: Sku = {
        code: form.code.trim().toUpperCase(),
        shortCode: form.shortCode.trim().toUpperCase(),
        productName: form.productName.trim(),
        category: form.category.trim() || "Lainnya",
        shelfLifeDays,
      }
      setList((prev) => [newSku, ...prev])
      toast.success(`SKU ${newSku.code} berhasil ditambahkan.`)
    } else if (editingCode) {
      setList((prev) =>
        prev.map((s) =>
          s.code === editingCode
            ? {
                ...s,
                shortCode: form.shortCode.trim().toUpperCase(),
                productName: form.productName.trim(),
                category: form.category.trim() || "Lainnya",
                shelfLifeDays,
              }
            : s
        )
      )
      toast.success(`SKU ${editingCode} berhasil diperbarui.`)
    }
    setFormOpen(false)
  }

  function remove(s: Sku) {
    setList((prev) => prev.filter((x) => x.code !== s.code))
    toast.success(`SKU ${s.code} dihapus.`)
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>Master Data SKU</CardTitle>
          <CardDescription>
            Mapping kode forecast ↔ kode singkat form Checker ↔ nama produk SPG.
          </CardDescription>
        </div>
        <Button size="sm" variant="brand" onClick={openAdd}>
          <Plus className="size-3.5" /> Tambah SKU
        </Button>
      </CardHeader>
      <CardContent className="pb-5">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Kode Forecast</TableHead>
              <TableHead>Kode Checker</TableHead>
              <TableHead>Nama Produk (SPG)</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Masa Simpan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((s) => (
              <TableRow key={s.code}>
                <TableCell>
                  <div className="flex gap-1.5">
                    <IconActionButton title="Lihat" onClick={() => setDetail(s)}>
                      <Eye className="size-4" />
                    </IconActionButton>
                    <IconActionButton title="Edit" onClick={() => openEdit(s)}>
                      <Pencil className="size-4" />
                    </IconActionButton>
                    <IconActionButton title="Hapus" onClick={() => setDeleteTarget(s)}>
                      <Trash2 className="size-4" />
                    </IconActionButton>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{s.code}</TableCell>
                <TableCell className="font-mono text-muted-foreground">{s.shortCode}</TableCell>
                <TableCell>{s.productName}</TableCell>
                <TableCell className="text-muted-foreground">{s.category}</TableCell>
                <TableCell className="text-right">{s.shelfLifeDays} hari</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formMode === "add" ? "Tambah SKU" : `Edit SKU ${editingCode}`}</DialogTitle>
            <DialogDescription>Data dummy, hanya tersimpan selama sesi ini.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Kode Forecast</Label>
              <Input
                value={form.code}
                disabled={formMode === "edit"}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="cth. ABC355"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kode Checker</Label>
              <Input
                value={form.shortCode}
                onChange={(e) => setForm((f) => ({ ...f, shortCode: e.target.value }))}
                placeholder="cth. ABB3"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nama Produk (SPG)</Label>
              <Input
                value={form.productName}
                onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Masa Simpan (hari)</Label>
              <Input
                type="number"
                value={form.shelfLifeDays}
                onChange={(e) => setForm((f) => ({ ...f, shelfLifeDays: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button variant="brand" onClick={save}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail SKU — {detail?.code}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <DetailField label="Kode Forecast" value={detail.code} />
              <DetailField label="Kode Checker" value={detail.shortCode} />
              <DetailField label="Produk" value={detail.productName} />
              <DetailField label="Kategori" value={detail.category} />
              <DetailField label="Masa Simpan" value={`${detail.shelfLifeDays} hari`} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Hapus SKU ${deleteTarget?.code}?`}
        description="Aksi ini tidak bisa dibatalkan (data dummy, hanya memengaruhi sesi ini)."
        confirmLabel="Hapus"
        destructive
        onConfirm={() => deleteTarget && remove(deleteTarget)}
      />
    </Card>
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
