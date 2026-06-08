"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CreditCard,
  Loader2,
  MapPin,
  Truck,
  Wallet,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"
import { formatRupiah } from "@/lib/format"
import { getShippingOptions, type ShippingOption } from "@/lib/shipping"
import { paymentMethods, createPaymentSession } from "@/lib/payment"
import type { Order, OrderItem } from "@/lib/types"
import { toast } from "sonner"

export function CheckoutView() {
  const router = useRouter()
  const { currentUser, cart, products, clearCart, placeOrder } = useStore()

  const [city, setCity] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null)
  const [loadingRates, setLoadingRates] = useState(false)
  const [paymentCode, setPaymentCode] = useState(paymentMethods[0].code)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    setCity(currentUser?.city ?? "")
  }, [currentUser])

  const subtotal = useMemo(
    () => cart.reduce((s, c) => s + c.product.price * c.qty, 0),
    [cart],
  )
  const totalWeight = useMemo(
    () => cart.reduce((s, c) => s + c.product.weightGram * c.qty, 0),
    [cart],
  )

  // Origin: ambil dari kota produk pertama (penjual)
  const originCity = cart[0]?.product.city ?? "Jakarta"

  async function handleCheckRates() {
    if (!city.trim()) {
      toast.error("Isi kota tujuan terlebih dahulu.")
      return
    }
    setLoadingRates(true)
    setSelectedShipping(null)
    try {
      const options = await getShippingOptions({
        originCity,
        destinationCity: city,
        weightGram: totalWeight,
      })
      setShippingOptions(options)
    } finally {
      setLoadingRates(false)
    }
  }

  const total = subtotal + (selectedShipping?.cost ?? 0)

  async function handlePay() {
    if (!currentUser) {
      router.push("/login")
      return
    }
    if (!city.trim() || !address.trim() || !phone.trim()) {
      toast.error("Lengkapi alamat pengiriman.")
      return
    }
    if (!selectedShipping) {
      toast.error("Pilih metode pengiriman.")
      return
    }
    setProcessing(true)

    const orderId = `ORD-${Date.now().toString().slice(-8)}`
    // SLOT PAYMENT GATEWAY — saat ini disimulasikan (lihat lib/payment.ts)
    const payment = await createPaymentSession({
      orderId,
      amount: total,
      method: paymentCode,
    })

    if (!payment.success) {
      setProcessing(false)
      toast.error(payment.message)
      return
    }

    const items: OrderItem[] = cart.map((c) => ({
      productId: c.product.id,
      name: c.product.name,
      image: c.product.image,
      price: c.product.price,
      qty: c.qty,
      weightGram: c.product.weightGram,
    }))

    const order: Order = {
      id: orderId,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      sellerId: cart[0].product.sellerId,
      storeName: cart[0].product.storeName,
      items,
      subtotal,
      shippingCost: selectedShipping.cost,
      total,
      courier: `${selectedShipping.courier} - ${selectedShipping.service}`,
      destinationCity: city,
      status: paymentCode === "cod" ? "diproses" : "menunggu_pembayaran",
      paymentMethod: paymentMethods.find((m) => m.code === paymentCode)?.name ?? paymentCode,
      createdAt: new Date().toISOString().slice(0, 10),
    }

    placeOrder(order)
    clearCart()
    setProcessing(false)
    toast.success("Pesanan berhasil dibuat!", { description: payment.message })
    router.push("/orders")
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
          <h1 className="text-xl font-semibold">Keranjang kosong</h1>
          <p className="text-muted-foreground">
            Tambahkan produk ke keranjang sebelum checkout.
          </p>
          <Button onClick={() => router.push("/")}>Mulai Belanja</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Checkout</h1>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-6">
            {/* Alamat */}
            <Card className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <MapPin className="size-5 text-primary" />
                <h2 className="text-base font-semibold">Alamat Pengiriman</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="city">Kota Tujuan</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="mis. Bandung"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">No. Telepon</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="address">Alamat Lengkap</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, kecamatan, kode pos"
                  />
                </div>
              </div>
            </Card>

            {/* Pengiriman */}
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Truck className="size-5 text-primary" />
                  <h2 className="text-base font-semibold">Metode Pengiriman</h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCheckRates}
                  disabled={loadingRates}
                >
                  {loadingRates && <Loader2 className="size-4 animate-spin" />}
                  Cek Ongkir
                </Button>
              </div>

              <p className="mb-3 text-xs text-muted-foreground">
                Dari {originCity} - Berat total {(totalWeight / 1000).toFixed(1)} kg.
                Tarif dihitung lokal; slot API kurir tersedia di{" "}
                <code className="rounded bg-muted px-1">lib/shipping.ts</code>.
              </p>

              {shippingOptions.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  Klik &quot;Cek Ongkir&quot; untuk melihat pilihan kurir.
                </div>
              ) : (
                <div className="grid gap-2">
                  {shippingOptions.map((opt) => {
                    const selected =
                      selectedShipping?.courier === opt.courier &&
                      selectedShipping?.service === opt.service
                    return (
                      <button
                        key={`${opt.courier}-${opt.service}`}
                        type="button"
                        onClick={() => setSelectedShipping(opt)}
                        className={cn(
                          "flex items-center justify-between rounded-lg border p-3 text-left transition-colors",
                          selected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50",
                        )}
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {opt.courier}{" "}
                            <span className="font-normal text-muted-foreground">
                              · {opt.service}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Estimasi {opt.etd}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">
                          {formatRupiah(opt.cost)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </Card>

            {/* Pembayaran */}
            <Card className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <Wallet className="size-5 text-primary" />
                <h2 className="text-base font-semibold">Metode Pembayaran</h2>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Slot payment gateway kosong (disimulasikan). Hubungkan API di{" "}
                <code className="rounded bg-muted px-1">lib/payment.ts</code>.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {paymentMethods.map((m) => {
                  const selected = paymentCode === m.code
                  return (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => setPaymentCode(m.code)}
                      className={cn(
                        "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50",
                      )}
                    >
                      <CreditCard className="mt-0.5 size-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.description}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </Card>
          </div>

          {/* Ringkasan */}
          <div>
            <Card className="sticky top-20 flex flex-col gap-4 p-5">
              <h2 className="text-base font-semibold">Ringkasan Pesanan</h2>
              <div className="flex flex-col gap-3">
                {cart.map((c) => (
                  <div key={c.product.id} className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.product.image || "/placeholder.svg"}
                      alt={c.product.name}
                      className="size-12 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">{c.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.qty} x {formatRupiah(c.product.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Ongkir</span>
                  <span>
                    {selectedShipping ? formatRupiah(selectedShipping.cost) : "-"}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatRupiah(total)}</span>
                </div>
              </div>

              {!currentUser && (
                <Badge variant="secondary" className="justify-center">
                  Masuk untuk menyelesaikan pesanan
                </Badge>
              )}

              <Button size="lg" onClick={handlePay} disabled={processing}>
                {processing && <Loader2 className="size-4 animate-spin" />}
                {currentUser ? "Bayar Sekarang" : "Masuk & Bayar"}
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
