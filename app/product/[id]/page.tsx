import { ProductDetailView } from "@/components/product-detail-view"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProductDetailView productId={id} />
}
