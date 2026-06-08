"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Package } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { OrderStatusBadge } from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/lib/store"
import { formatDate, formatRupiah } from "@/lib/format"

export function OrdersView() {
  const { orders, currentUser, updateOrderStatus } = useStore()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  const myOrders = currentUser
    ? orders.filter((o) => o.buyerId === currentUser.id)
    : []

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold text-foreground">
          Pesanan Saya
        </h1>

        {!currentUser ? (
          <Card className="flex flex-col items-center gap-4 py-16">
            <p className="text-muted-foreground">
              Masuk untuk melihat pesanan Anda.
            </p>
            <Button asChild>
              <Link href="/login">Masuk</Link>
            </Button>
          </Card>
        ) : myOrders.length === 0 ? (
          <Card className="flex flex-col items-center gap-4 py-16">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <Package className="size-7 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Belum ada pesanan.</p>
            <Button asChild>
              <Link href="/">Mulai Belanja</Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {myOrders.map((order) => (
              <Card key={order.id} className="overflow-hidden p-0">
                <div className="flex items-center justify-between gap-2 bg-muted/50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-foreground">
                      {order.id}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="p-4">
                  <p className="mb-3 text-sm font-medium text-foreground">
                    {order.storeName}
                  </p>
                  {order.items.map((item) => (
                    <div
                      key={item.productId}
                      className="mb-3 flex items-center gap-3"
                    >
                      <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.qty} x {formatRupiah(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <Separator className="my-3" />
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div className="text-xs text-muted-foreground">
                      <p>Kurir: {order.courier}</p>
                      <p>Pembayaran: {order.paymentMethod}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        Total Belanja
                      </p>
                      <p className="text-lg font-bold text-primary">
                        {formatRupiah(order.total)}
                      </p>
                    </div>
                  </div>
                  {order.status === "menunggu_pembayaran" && (
                    <Button
                      className="mt-3 w-full sm:w-auto"
                      size="sm"
                      onClick={() => updateOrderStatus(order.id, "diproses")}
                    >
                      Bayar Sekarang
                    </Button>
                  )}
                  {order.status === "dikirim" && (
                    <Button
                      className="mt-3 w-full sm:w-auto"
                      size="sm"
                      variant="outline"
                      onClick={() => updateOrderStatus(order.id, "selesai")}
                    >
                      Pesanan Diterima
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
