"use client"

import Link from "next/link"
import { Star } from "lucide-react"
import { Card } from "@/components/ui/card"
import { formatRupiah } from "@/lib/format"
import type { Product } from "@/lib/types"

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <Card className="overflow-hidden p-0 transition-shadow hover:shadow-md hover:shadow-primary/10">
        <div className="aspect-square overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-1.5 p-3">
          <h3 className="line-clamp-2 min-h-10 text-sm leading-tight text-foreground">
            {product.name}
          </h3>
          <p className="text-base font-bold text-primary">
            {formatRupiah(product.price)}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.sold} terjual</span>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {product.city}
          </p>
        </div>
      </Card>
    </Link>
  )
}
