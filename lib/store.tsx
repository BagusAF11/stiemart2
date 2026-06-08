"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  seedConversations,
  seedMessages,
  seedOrders,
  seedProducts,
  seedUsers,
} from "./mock-data"
import type {
  ChatMessage,
  Conversation,
  Order,
  OrderStatus,
  Product,
  Role,
  User,
} from "./types"

export interface CartItem {
  product: Product
  qty: number
}

interface StoreState {
  currentUser: User | null
  users: User[]
  products: Product[]
  orders: Order[]
  conversations: Conversation[]
  messages: ChatMessage[]
  cart: CartItem[]
}

interface StoreContextValue extends StoreState {
  login: (email: string, password: string) => User | null
  register: (data: {
    name: string
    email: string
    password: string
    role: Role
    storeName?: string
    city?: string
  }) => User | null
  logout: () => void
  addToCart: (product: Product, qty?: number) => void
  updateCartQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  placeOrder: (order: Order) => void
  updateOrderStatus: (orderId: string, status: OrderStatus) => void
  addProduct: (product: Product) => void
  updateProduct: (product: Product) => void
  deleteProduct: (productId: string) => void
  deleteUser: (userId: string) => void
  getOrCreateConversation: (
    buyer: User,
    sellerId: string,
    storeName: string,
    product?: Product,
  ) => Conversation
  sendMessage: (conversationId: string, senderId: string, text: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

const STORAGE_KEY = "steamert-store-v1"

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>({
    currentUser: null,
    users: seedUsers,
    products: seedProducts,
    orders: seedOrders,
    conversations: seedConversations,
    messages: seedMessages,
    cart: [],
  })
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoreState>
        setState((prev) => ({ ...prev, ...parsed }))
      }
    } catch {
      // ignore
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state, hydrated])

  const value = useMemo<StoreContextValue>(() => {
    return {
      ...state,
      login(email, password) {
        const user = state.users.find(
          (u) => u.email === email && u.password === password,
        )
        if (user) {
          setState((prev) => ({ ...prev, currentUser: user }))
          return user
        }
        return null
      },
      register(data) {
        if (state.users.some((u) => u.email === data.email)) return null
        const newUser: User = {
          id: `u-${Date.now()}`,
          name: data.name,
          email: data.email,
          password: data.password,
          role: data.role,
          storeName: data.storeName,
          city: data.city,
          joinedAt: new Date().toISOString().slice(0, 10),
        }
        setState((prev) => ({
          ...prev,
          users: [...prev.users, newUser],
          currentUser: newUser,
        }))
        return newUser
      },
      logout() {
        setState((prev) => ({ ...prev, currentUser: null, cart: [] }))
      },
      addToCart(product, qty = 1) {
        setState((prev) => {
          const existing = prev.cart.find((c) => c.product.id === product.id)
          if (existing) {
            return {
              ...prev,
              cart: prev.cart.map((c) =>
                c.product.id === product.id
                  ? { ...c, qty: c.qty + qty }
                  : c,
              ),
            }
          }
          return { ...prev, cart: [...prev.cart, { product, qty }] }
        })
      },
      updateCartQty(productId, qty) {
        setState((prev) => ({
          ...prev,
          cart: prev.cart
            .map((c) =>
              c.product.id === productId ? { ...c, qty: Math.max(1, qty) } : c,
            )
            .filter((c) => c.qty > 0),
        }))
      },
      removeFromCart(productId) {
        setState((prev) => ({
          ...prev,
          cart: prev.cart.filter((c) => c.product.id !== productId),
        }))
      },
      clearCart() {
        setState((prev) => ({ ...prev, cart: [] }))
      },
      placeOrder(order) {
        setState((prev) => ({
          ...prev,
          orders: [order, ...prev.orders],
          products: prev.products.map((p) => {
            const item = order.items.find((i) => i.productId === p.id)
            return item
              ? { ...p, stock: Math.max(0, p.stock - item.qty), sold: p.sold + item.qty }
              : p
          }),
        }))
      },
      updateOrderStatus(orderId, status) {
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, status } : o,
          ),
        }))
      },
      addProduct(product) {
        setState((prev) => ({ ...prev, products: [product, ...prev.products] }))
      },
      updateProduct(product) {
        setState((prev) => ({
          ...prev,
          products: prev.products.map((p) =>
            p.id === product.id ? product : p,
          ),
        }))
      },
      deleteProduct(productId) {
        setState((prev) => ({
          ...prev,
          products: prev.products.filter((p) => p.id !== productId),
        }))
      },
      deleteUser(userId) {
        setState((prev) => ({
          ...prev,
          users: prev.users.filter((u) => u.id !== userId),
        }))
      },
      getOrCreateConversation(buyer, sellerId, storeName, product) {
        const existing = state.conversations.find(
          (c) => c.buyerId === buyer.id && c.sellerId === sellerId,
        )
        if (existing) return existing
        const conv: Conversation = {
          id: `conv-${Date.now()}`,
          buyerId: buyer.id,
          buyerName: buyer.name,
          sellerId,
          storeName,
          productId: product?.id,
          productName: product?.name,
          lastMessage: "",
          updatedAt: new Date().toISOString(),
        }
        setState((prev) => ({
          ...prev,
          conversations: [conv, ...prev.conversations],
        }))
        return conv
      },
      sendMessage(conversationId, senderId, text) {
        const msg: ChatMessage = {
          id: `m-${Date.now()}`,
          conversationId,
          senderId,
          text,
          createdAt: new Date().toISOString(),
        }
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, msg],
          conversations: prev.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, lastMessage: text, updatedAt: msg.createdAt }
              : c,
          ),
        }))
      },
    }
  }, [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}
