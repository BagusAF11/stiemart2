"use client"

import { useMemo, useState } from "react"
import {
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import {
  DashboardShell,
  StatCard,
  type NavItem,
} from "@/components/dashboard-shell"
import { OrderStatusBadge } from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useStore } from "@/lib/store"
import { formatRupiah } from "@/lib/format"
import { toast } from "sonner"

const navItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
]

export function AdminDashboard() {
  return (
    <DashboardShell requiredRole="admin" navItems={navItems} title="Dashboard Admin">
      <AdminContent />
    </DashboardShell>
  )
}

function AdminContent() {
  const { users, products, orders, deleteUser, deleteProduct } = useStore()
  const [userQuery, setUserQuery] = useState("")
  const [toDelete, setToDelete] = useState<{
    type: "user" | "product"
    id: string
    name: string
  } | null>(null)

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== "dibatalkan")
      .reduce((sum, o) => sum + o.total, 0)
    return {
      revenue,
      buyers: users.filter((u) => u.role === "buyer").length,
      sellers: users.filter((u) => u.role === "seller").length,
      admins: users.filter((u) => u.role === "admin").length,
      totalUsers: users.length,
      totalProducts: products.length,
      totalOrders: orders.length,
    }
  }, [orders, users, products])

  const chartData = useMemo(() => {
    const map = new Map<string, number>()
    for (const o of orders) {
      if (o.status === "dibatalkan") continue
      const month = o.createdAt.slice(0, 7)
      map.set(month, (map.get(month) ?? 0) + o.total)
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, total]) => ({ month, total }))
  }, [orders])

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(userQuery.toLowerCase()),
  )

  function confirmDelete() {
    if (!toDelete) return
    if (toDelete.type === "user") {
      deleteUser(toDelete.id)
      toast.success("Pengguna dihapus")
    } else {
      deleteProduct(toDelete.id)
      toast.success("Produk dihapus")
    }
    setToDelete(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Pendapatan" value={formatRupiah(stats.revenue)} icon={TrendingUp} />
        <StatCard label="Total Pengguna" value={String(stats.totalUsers)} icon={Users} />
        <StatCard label="Total Produk" value={String(stats.totalProducts)} icon={Package} />
        <StatCard label="Total Pesanan" value={String(stats.totalOrders)} icon={ShoppingCart} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold">Pendapatan Bulanan</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={12}
                tickFormatter={(v) => `${(v as number) / 1000}k`}
              />
              <Bar dataKey="total" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="flex flex-col gap-4 p-5">
          <h2 className="text-base font-semibold">Komposisi Pengguna</h2>
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <Users className="size-5 text-primary" />
              <span className="text-sm font-medium">Pembeli</span>
            </div>
            <span className="text-lg font-bold">{stats.buyers}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <Store className="size-5 text-primary" />
              <span className="text-sm font-medium">Penjual</span>
            </div>
            <span className="text-lg font-bold">{stats.sellers}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-5 text-primary" />
              <span className="text-sm font-medium">Admin</span>
            </div>
            <span className="text-lg font-bold">{stats.admins}</span>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Pengguna</TabsTrigger>
          <TabsTrigger value="products">Produk</TabsTrigger>
          <TabsTrigger value="orders">Pesanan</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <Card className="p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold">Manajemen Pengguna</h2>
              <Input
                placeholder="Cari pengguna..."
                className="sm:max-w-xs"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
              />
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Peran</TableHead>
                    <TableHead>Bergabung</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                              {u.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{u.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={u.role === "admin" ? "default" : "secondary"}
                          className="capitalize"
                        >
                          {u.role === "buyer"
                            ? "Pembeli"
                            : u.role === "seller"
                              ? "Penjual"
                              : "Admin"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.joinedAt}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={u.role === "admin"}
                          onClick={() =>
                            setToDelete({ type: "user", id: u.id, name: u.name })
                          }
                        >
                          <Trash2 className="size-4 text-destructive" />
                          <span className="sr-only">Hapus {u.name}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="mt-4">
          <Card className="p-5">
            <h2 className="mb-4 text-base font-semibold">Semua Produk</h2>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead>Toko</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image || "/placeholder.svg"}
                            alt={p.name}
                            className="size-10 rounded-md object-cover"
                          />
                          <span className="line-clamp-1 font-medium">{p.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{p.storeName}</TableCell>
                      <TableCell>{formatRupiah(p.price)}</TableCell>
                      <TableCell>{p.stock}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setToDelete({ type: "product", id: p.id, name: p.name })
                          }
                        >
                          <Trash2 className="size-4 text-destructive" />
                          <span className="sr-only">Hapus {p.name}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-4">
          <Card className="p-5">
            <h2 className="mb-4 text-base font-semibold">Semua Pesanan</h2>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Pesanan</TableHead>
                    <TableHead>Pembeli</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">{o.id}</TableCell>
                      <TableCell>{o.buyerName}</TableCell>
                      <TableCell>{formatRupiah(o.total)}</TableCell>
                      <TableCell>
                        <OrderStatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{o.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi hapus</DialogTitle>
            <DialogDescription>
              Yakin ingin menghapus{" "}
              <span className="font-medium text-foreground">{toDelete?.name}</span>?
              Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
