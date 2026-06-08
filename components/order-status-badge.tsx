import { cn } from "@/lib/utils"
import { orderStatusColor, orderStatusLabel } from "@/lib/format"
import type { OrderStatus } from "@/lib/types"

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        orderStatusColor[status],
      )}
    >
      {orderStatusLabel[status]}
    </span>
  )
}
