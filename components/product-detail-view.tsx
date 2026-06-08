"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import {
  ChevronLeft,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Store,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { formatRupiah } from "@/lib/format"

export function ProductDetailView({ productId }: { productId: string }) {
  const { products, addToCart, currentUser, getOrCreateConversation } =
    useStore()
  const router = useRouter()
  const [qty, setQty] = useState(1)

  const product = products.find((p) => p.id === productId)

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <p className="text-muted-foreground">Produk tidak ditemukan.</p>
          <Button asChild className="mt-4">
            <Link href="/">Kembali ke beranda</Link>
          </Button>
        </div>
      </div>
    )
  }

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 5)

  function handleAddToCart() {
    addToCart(product!, qty)
    toast.success("Produk ditambahkan ke keranjang.")
  }

  function handleBuyNow() {
    if (!currentUser) {
      router.push("/login")
      return
    }
    addToCart(product!, qty)
    router.push("/checkout")
  }

  function handleChat() {
    if (!currentUser) {
      router.push("/login")
      return
    }
    const conv = getOrCreateConversation(
      currentUser,
      product!.sellerId,
      product!.storeName,
      product!,
    )
    router.push(`/chat?c=${conv.id}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4 -ml-2"
        >
          <ChevronLeft className="size-4" />
          Kembali
        </Button>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr_320px]">
          {/* Image */}
          <div className="overflow-hidden rounded-xl border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="space-y-4">
            <div>
              <Badge variant="secondary" className="mb-2">
                {product.category}
              </Badge>
              <h1 className="text-balance text-2xl font-bold text-foreground">
                {product.name}
              </h1>
              <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {product.rating}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.sold} terjual</span>
                <span aria-hidden="true">·</span>
                <span>Stok {product.stock}</span>
              </div>
            </div>

            <p className="text-3xl font-bold text-primary">
              {formatRupiah(product.price)}
            </p>

            <Separator />

            <div>
              <h2 className="mb-2 font-semibold text-foreground">Deskripsi</h2>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Berat</p>
                <p className="font-medium text-foreground">
                  {product.weightGram} gram
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Dikirim dari</p>
                <p className="font-medium text-foreground">{product.city}</p>
              </div>
            </div>

            <Card className="flex flex-row items-center gap-3 p-3">
              <Avatar>
                <AvatarFallback className="bg-primary/10 text-primary">
                  <Store className="size-4" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {product.storeName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {product.city}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleChat}>
                <MessageCircle className="size-4" />
                Chat
              </Button>
            </Card>
          </div>

          {/* Buy box */}
          <Card className="h-fit space-y-4 p-4 lg:sticky lg:top-20">
            <h2 className="font-semibold text-foreground">Atur jumlah</h2>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border border-border">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Kurangi"
                >
                  <Minus className="size-4" />
                </Button>
                <span className="w-10 text-center text-sm font-medium">
                  {qty}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                  aria-label="Tambah"
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              <span className="text-sm text-muted-foreground">
                Stok {product.stock}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold text-foreground">
                {formatRupiah(product.price * qty)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={handleBuyNow}>Beli Sekarang</Button>
              <Button variant="outline" onClick={handleAddToCart}>
                <ShoppingCart className="size-4" />
                Keranjang
              </Button>
            </div>
          </Card>
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Produk Serupa
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
