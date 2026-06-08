"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Search,
  ShoppingCart,
  Store,
  User as UserIcon,
} from "lucide-react"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useStore } from "@/lib/store"

export function SiteHeader({
  onSearch,
}: {
  onSearch?: (q: string) => void
}) {
  const { currentUser, cart, logout } = useStore()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0)

  const dashboardHref =
    currentUser?.role === "admin"
      ? "/admin"
      : currentUser?.role === "seller"
        ? "/seller"
        : "/orders"

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4">
        <Link href="/" aria-label="Beranda Steamert">
          <Logo />
        </Link>

        <form
          className="relative ml-2 hidden flex-1 sm:block"
          onSubmit={(e) => {
            e.preventDefault()
            onSearch?.(query)
          }}
        >
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              onSearch?.(e.target.value)
            }}
            placeholder="Cari produk di Steamert..."
            className="pl-9"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label="Chat"
          >
            <Link href="/chat">
              <MessageCircle className="size-5" />
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Keranjang"
          >
            <Link href="/cart">
              <ShoppingCart className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>

          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="gap-2 pl-2 pr-1 sm:pr-3"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:inline">
                    {currentUser.name.split(" ")[0]}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{currentUser.name}</span>
                    <span className="text-xs font-normal capitalize text-muted-foreground">
                      {currentUser.role === "buyer"
                        ? "Pembeli"
                        : currentUser.role === "seller"
                          ? "Penjual"
                          : "Admin"}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={dashboardHref}>
                    {currentUser.role === "admin" ? (
                      <LayoutDashboard className="size-4" />
                    ) : currentUser.role === "seller" ? (
                      <Store className="size-4" />
                    ) : (
                      <UserIcon className="size-4" />
                    )}
                    {currentUser.role === "buyer"
                      ? "Pesanan Saya"
                      : "Dashboard"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/chat">
                    <MessageCircle className="size-4" />
                    Pesan
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Masuk</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Daftar</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
