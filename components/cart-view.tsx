"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/lib/store"
import { formatRupiah } from "@/lib/format"

export function CartView() {
  const { cart, updateCartQty, removeFromCart, currentUser } = useStore()
  const router = useRouter()
  const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold text-foreground">
          Keranjang Belanja
        </h1>

        {cart.length === 0 ? (
          <Card className="flex flex-col items-center gap-4 py-16">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="size-7 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Keranjang Anda kosong.</p>
            <Button asChild>
              <Link href="/">Mulai Belanja</Link>
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {cart.map((item) => (
                <Card
                  key={item.product.id}
                  className="flex flex-row items-center gap-4 p-3"
                >
                  <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.image || "/placeholder.svg"}
                      alt={item.product.name}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${item.product.id}`}
                      className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.product.storeName}
                    </p>
                    <p className="mt-1 font-bold text-primary">
                      {formatRupiah(item.product.price)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFromCart(item.product.id)}
                      aria-label="Hapus"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                    <div className="flex items-center rounded-lg border border-border">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() =>
                          updateCartQty(item.product.id, item.qty - 1)
                        }
                        aria-label="Kurangi"
                      >
                        <Minus className="size-3.5" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {item.qty}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() =>
                          updateCartQty(item.product.id, item.qty + 1)
                        }
                        aria-label="Tambah"
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="h-fit space-y-4 p-4 lg:sticky lg:top-20">
              <h2 className="font-semibold text-foreground">
                Ringkasan Belanja
              </h2>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Total Harga ({cart.reduce((s, c) => s + c.qty, 0)} barang)
                </span>
                <span className="font-medium text-foreground">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">Subtotal</span>
                <span className="text-lg font-bold text-foreground">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <Button
                className="w-full"
                onClick={() =>
                  router.push(currentUser ? "/checkout" : "/login")
                }
              >
                Lanjut ke Pembayaran
              </Button>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
