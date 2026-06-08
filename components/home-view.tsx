"use client"

import { useMemo, useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"

const categories = ["Semua", "Elektronik", "Fashion"]

export function HomeView() {
  const { products } = useStore()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("Semua")

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchQuery = p.name.toLowerCase().includes(query.toLowerCase())
      const matchCat = category === "Semua" || p.category === category
      return matchQuery && matchCat
    })
  }, [products, query, category])

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader onSearch={setQuery} />

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Hero */}
        <section className="overflow-hidden rounded-2xl bg-primary text-primary-foreground">
          <div className="flex flex-col items-center gap-6 px-6 py-10 sm:flex-row sm:px-10 sm:py-12">
            <div className="flex-1 space-y-3 text-center sm:text-left">
              <p className="text-sm font-medium text-primary-foreground/80">
                Selamat datang di Steamert
              </p>
              <h1 className="text-balance text-3xl font-bold leading-tight sm:text-4xl">
                Belanja lebih mudah, aman, dan cepat
              </h1>
              <p className="max-w-md text-pretty text-sm text-primary-foreground/80">
                Temukan ribuan produk dari penjual tepercaya. Chat langsung,
                hitung ongkir, dan bayar dengan aman.
              </p>
            </div>
            <div className="w-full max-w-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hero-banner.png"
                alt="Promo belanja Steamert"
                className="w-full rounded-xl"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Produk Terbaru
            </h2>
            <div className="flex gap-2">
              {categories.map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={category === c ? "default" : "outline"}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Tidak ada produk yang cocok dengan pencarian.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-12 border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted-foreground">
          <p>Steamert — Marketplace modern untuk semua kebutuhan Anda.</p>
          <p className="mt-1 text-xs">
            Demo aplikasi. Slot API ongkir & payment gateway dikosongkan.
          </p>
        </div>
      </footer>
    </div>
  )
}
