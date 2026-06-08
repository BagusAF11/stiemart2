"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { MessageCircle, Send } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"

export function ChatView() {
  const {
    currentUser,
    conversations,
    messages,
    sendMessage,
  } = useStore()
  const router = useRouter()
  const params = useSearchParams()
  const [mounted, setMounted] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [text, setText] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  const myConversations = useMemo(() => {
    if (!currentUser) return []
    return conversations
      .filter((c) =>
        currentUser.role === "seller"
          ? c.sellerId === currentUser.id
          : c.buyerId === currentUser.id,
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
  }, [conversations, currentUser])

  useEffect(() => {
    const fromUrl = params.get("c")
    if (fromUrl) setActiveId(fromUrl)
    else if (myConversations.length > 0 && !activeId) {
      setActiveId(myConversations[0].id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, myConversations.length])

  const activeConv = myConversations.find((c) => c.id === activeId)
  const activeMessages = messages
    .filter((m) => m.conversationId === activeId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [activeMessages.length, activeId])

  if (!mounted) return null

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <Card className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 py-16">
          <p className="text-muted-foreground">
            Masuk untuk menggunakan fitur chat.
          </p>
          <Button asChild>
            <Link href="/login">Masuk</Link>
          </Button>
        </Card>
      </div>
    )
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !activeId || !currentUser) return
    sendMessage(activeId, currentUser.id, text.trim())
    setText("")
  }

  function counterpartName(convId: string) {
    const c = myConversations.find((x) => x.id === convId)
    if (!c) return ""
    return currentUser!.role === "seller" ? c.buyerName : c.storeName
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 px-4 py-6">
        <Card className="grid w-full grid-cols-1 overflow-hidden p-0 sm:grid-cols-[280px_1fr]">
          {/* Conversation list */}
          <div
            className={cn(
              "border-border sm:border-r",
              activeConv ? "hidden sm:block" : "block",
            )}
          >
            <div className="border-b border-border p-4">
              <h2 className="font-semibold text-foreground">Pesan</h2>
            </div>
            <div className="divide-y divide-border">
              {myConversations.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                  Belum ada percakapan.
                </p>
              ) : (
                myConversations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-muted",
                      activeId === c.id && "bg-primary/5",
                    )}
                  >
                    <Avatar className="size-10">
                      <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                        {counterpartName(c.id).charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {counterpartName(c.id)}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.lastMessage || "Mulai percakapan"}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat panel */}
          <div className="flex min-h-[60vh] flex-col">
            {!activeConv ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
                <MessageCircle className="size-10" />
                <p className="text-sm">Pilih percakapan untuk memulai.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-border p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="sm:hidden"
                    onClick={() => setActiveId(null)}
                  >
                    Kembali
                  </Button>
                  <Avatar className="size-9">
                    <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                      {counterpartName(activeConv.id).charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {counterpartName(activeConv.id)}
                    </p>
                    {activeConv.productName && (
                      <p className="text-xs text-muted-foreground">
                        Re: {activeConv.productName}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  ref={scrollRef}
                  className="flex-1 space-y-2 overflow-y-auto bg-muted/30 p-4"
                >
                  {activeMessages.map((m) => {
                    const mine = m.senderId === currentUser.id
                    return (
                      <div
                        key={m.id}
                        className={cn(
                          "flex",
                          mine ? "justify-end" : "justify-start",
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                            mine
                              ? "rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-bl-sm bg-card text-foreground shadow-sm",
                          )}
                        >
                          {m.text}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-border p-3"
                >
                  <Input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Tulis pesan..."
                    className="flex-1"
                  />
                  <Button type="submit" size="icon" aria-label="Kirim">
                    <Send className="size-4" />
                  </Button>
                </form>
              </>
            )}
          </div>
        </Card>
      </main>
    </div>
  )
}
