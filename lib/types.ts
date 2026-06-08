export type Role = "buyer" | "seller" | "admin"

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  avatar?: string
  storeName?: string
  city?: string
  joinedAt: string
}

export interface Product {
  id: string
  sellerId: string
  storeName: string
  name: string
  description: string
  price: number
  stock: number
  weightGram: number
  category: string
  image: string
  rating: number
  sold: number
  city: string
  createdAt: string
}

export type OrderStatus =
  | "menunggu_pembayaran"
  | "diproses"
  | "dikirim"
  | "selesai"
  | "dibatalkan"

export interface OrderItem {
  productId: string
  name: string
  image: string
  price: number
  qty: number
  weightGram: number
}

export interface Order {
  id: string
  buyerId: string
  buyerName: string
  sellerId: string
  storeName: string
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  total: number
  courier: string
  destinationCity: string
  status: OrderStatus
  paymentMethod: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  text: string
  createdAt: string
}

export interface Conversation {
  id: string
  buyerId: string
  buyerName: string
  sellerId: string
  storeName: string
  productId?: string
  productName?: string
  lastMessage: string
  updatedAt: string
}
