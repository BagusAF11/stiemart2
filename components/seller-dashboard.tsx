"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  DollarSign,
  LayoutDashboard,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react"
import {
  DashboardShell,
  StatCard,
  type NavItem,
} from "@/components/dashboard-shell"
import { OrderStatusBadge } from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { formatRupiah } from "@/lib/format"
import type { OrderStatus, Product } from "@/lib/types"

const navItems: NavItem[] = [
  { href: "/seller", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "Pesan", icon: MessageCircle },
]

const statusFlow: OrderStatus[] = [
  "menunggu_pembayaran",
  "diproses",
  "dikirim",
  "selesai",
]

const emptyForm = {
  name: "",
  price: "",
  stock: "",
  weightGram: "",
  category: "Elektronik",
  description: "",
  image: "/products/headphone.png",
}

export function SellerDashboard() {
  return (
    <DashboardShell
      requiredRole="seller"
      navItems={navItems}
      title="Dashboard Penjual"
    >
      <SellerContent />
    </DashboardShell>
  )
}

function SellerContent() {
  const {
    currentUser,
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  } = useStore()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState(emptyForm)

  const myProducts = products.filter((p) => p.sellerId === currentUser!.id)
  const myOrders = orders.filter((o) => o.sellerId === currentUser!.id)
  const revenue = myOrders
    .filter((o) => o.status === "selesai")
    .reduce((s, o) => s + o.subtotal, 0)

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      name: p.name,
      price: String(p.price),
      stock: String(p.stock),
      weightGram: String(p.weightGram),
      category: p.category,
      description: p.description,
      image: p.image,
    })
    setDialogOpen(true)
  }

  function handleSave() {
    if (!form.name.trim() || !form.price) {
      toast.error("Nama dan harga produk wajib diisi.")
      return
    }
    if (editing) {
      updateProduct({
        ...editing,
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock) || 0,
        weightGram: Number(form.weightGram) || 100,
        category: form.category,
        description: form.description,
        image: form.image,
      })
      toast.success("Produk diperbarui.")
    } else {
      addProduct({
        id: `p-${Date.now()}`,
        sellerId: currentUser!.id,
        storeName: currentUser!.storeName || currentUser!.name,
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock) || 0,
        weightGram: Number(form.weightGram) || 100,
        category: form.category,
        image: form.image,
        rating: 5,
        sold: 0,
        city: currentUser!.city || "Indonesia",
        createdAt: new Date().toISOString().slice(0, 10),
      })
      toast.success("Produk ditambahkan.")
    }
    setDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Produk"
          value={String(myProducts.length)}
          icon={Package}
        />
        <StatCard
          label="Total Pesanan"
          value={String(myOrders.length)}
          icon={ShoppingBag}
        />
        <StatCard
          label="Pendapatan"
          value={formatRupiah(revenue)}
          icon={DollarSign}
        />
        <StatCard
          label="Produk Terjual"
          value={String(myProducts.reduce((s, p) => s + p.sold, 0))}
          icon={LayoutDashboard}
        />
      </div>

      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Produk</TabsTrigger>
          <TabsTrigger value="orders">Pesanan</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="mt-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Daftar Produk</h2>
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" />
              Tambah Produk
            </Button>
          </div>
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead className="hidden sm:table-cell">Stok</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Terjual
                  </TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Belum ada produk. Tambahkan produk pertama Anda.
                    </TableCell>
                  </TableRow>
                ) : (
                  myProducts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.image || "/placeholder.svg"}
                              alt={p.name}
                              className="size-full object-cover"
                            />
                          </div>
                          <span className="line-clamp-1 max-w-40 text-sm font-medium">
                            {p.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatRupiah(p.price)}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {p.stock}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {p.sold}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => openEdit(p)}
                            aria-label="Edit"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => {
                              deleteProduct(p.id)
                              toast.success("Produk dihapus.")
                            }}
                            aria-label="Hapus"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-4">
          <h2 className="mb-3 font-semibold text-foreground">
            Pesanan Masuk
          </h2>
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Pembeli</TableHead>
                  <TableHead className="hidden sm:table-cell">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myOrders.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Belum ada pesanan masuk.
                    </TableCell>
                  </TableRow>
                ) : (
                  myOrders.map((o) => {
                    const idx = statusFlow.indexOf(o.status)
                    const next =
                      idx >= 0 && idx < statusFlow.length - 1
                        ? statusFlow[idx + 1]
                        : null
                    return (
                      <TableRow key={o.id}>
                        <TableCell className="text-sm font-medium">
                          {o.id}
                        </TableCell>
                        <TableCell className="text-sm">{o.buyerName}</TableCell>
                        <TableCell className="hidden text-sm sm:table-cell">
                          {formatRupiah(o.total)}
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={o.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {next ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                updateOrderStatus(o.id, next)
                                toast.success("Status pesanan diperbarui.")
                              }}
                            >
                              Tandai{" "}
                              {next === "diproses"
                                ? "Diproses"
                                : next === "dikirim"
                                  ? "Dikirim"
                                  : "Selesai"}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              -
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Produk" : "Tambah Produk"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi produk Anda.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="p-name">Nama Produk</Label>
              <Input
                id="p-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="p-price">Harga (Rp)</Label>
                <Input
                  id="p-price"
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-stock">Stok</Label>
                <Input
                  id="p-stock"
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="p-weight">Berat (gram)</Label>
                <Input
                  id="p-weight"
                  type="number"
                  value={form.weightGram}
                  onChange={(e) =>
                    setForm({ ...form, weightGram: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label>Kategori</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Elektronik">Elektronik</SelectItem>
                    <SelectItem value="Fashion">Fashion</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="p-desc">Deskripsi</Label>
              <Textarea
                id="p-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSave}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
