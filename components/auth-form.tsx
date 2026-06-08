"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useStore } from "@/lib/store"
import type { Role } from "@/lib/types"

const roleOptions: { value: Role; label: string; desc: string }[] = [
  { value: "buyer", label: "Pembeli", desc: "Belanja produk" },
  { value: "seller", label: "Penjual", desc: "Jual produk" },
]

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("buyer")
  const [storeName, setStoreName] = useState("")
  const [city, setCity] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    if (mode === "login") {
      const user = login(email, password)
      setLoading(false)
      if (!user) {
        toast.error("Email atau kata sandi salah.")
        return
      }
      toast.success(`Selamat datang, ${user.name.split(" ")[0]}!`)
      redirectByRole(user.role)
    } else {
      if (role === "seller" && !storeName.trim()) {
        setLoading(false)
        toast.error("Nama toko wajib diisi untuk penjual.")
        return
      }
      const user = register({ name, email, password, role, storeName, city })
      setLoading(false)
      if (!user) {
        toast.error("Email sudah terdaftar.")
        return
      }
      toast.success("Pendaftaran berhasil!")
      redirectByRole(user.role)
    }
  }

  function redirectByRole(r: Role) {
    if (r === "admin") router.push("/admin")
    else if (r === "seller") router.push("/seller")
    else router.push("/")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 flex justify-center"
          aria-label="Beranda"
        >
          <Logo />
        </Link>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              {mode === "login" ? "Masuk ke Steamert" : "Buat Akun Steamert"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Masukkan email dan kata sandi Anda."
                : "Daftar sebagai pembeli atau penjual."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "register" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    {roleOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRole(opt.value)}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          role === opt.value
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <span className="block text-sm font-semibold text-foreground">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {opt.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nama Lengkap</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Anda"
                      required
                    />
                  </div>
                </>
              )}

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Kata Sandi</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {mode === "register" && (
                <>
                  {role === "seller" && (
                    <div className="grid gap-2">
                      <Label htmlFor="storeName">Nama Toko</Label>
                      <Input
                        id="storeName"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="Toko Anda"
                      />
                    </div>
                  )}
                  <div className="grid gap-2">
                    <Label htmlFor="city">Kota</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kota Anda"
                    />
                  </div>
                </>
              )}

              <Button type="submit" className="mt-1" disabled={loading}>
                {loading
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk"
                    : "Daftar"}
              </Button>
            </form>

            {mode === "login" && (
              <div className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                <p className="mb-1 font-medium text-foreground">
                  Akun demo:
                </p>
                <p>Admin: admin@steamert.com / admin123</p>
                <p>Penjual: seller@steamert.com / seller123</p>
                <p>Pembeli: buyer@steamert.com / buyer123</p>
              </div>
            )}

            <p className="mt-4 text-center text-sm text-muted-foreground">
              {mode === "login" ? (
                <>
                  Belum punya akun?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-primary hover:underline"
                  >
                    Daftar
                  </Link>
                </>
              ) : (
                <>
                  Sudah punya akun?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    Masuk
                  </Link>
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
