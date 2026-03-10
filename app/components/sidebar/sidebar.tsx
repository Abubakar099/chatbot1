"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sparkles } from "lucide-react"
import ChatList, { type ChatSummary } from "./chat-list"

export default function Sidebar() {
  const router = useRouter()
  const [chats, setChats] = useState<ChatSummary[]>([])
  const [loading, setLoading] = useState(false)

  async function loadChats() {
    const res = await fetch("/api/chats", { cache: "no-store" })

    if (!res.ok) {
      throw new Error("Failed to load chats")
    }

    const data = (await res.json()) as ChatSummary[]
    setChats(data)
  }

  useEffect(() => {
    loadChats()
  }, [])

  useEffect(() => {
    function handleChatUpdated() {
      void loadChats()
    }

    window.addEventListener("chat-updated", handleChatUpdated)
    return () => window.removeEventListener("chat-updated", handleChatUpdated)
  }, [])

  async function createChat() {
    try {
      setLoading(true)
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: "New Chat" })
      })

      if (!res.ok) {
        throw new Error("Failed to create chat")
      }

      const chat = (await res.json()) as ChatSummary

      await loadChats()
      router.push(`/chat/${chat.id}`)
      router.refresh()
    } catch (error) {
      console.error(error)
      alert("Could not create chat. Check server console/API logs.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <aside className="mx-4 mt-4 rounded-3xl border border-slate-200/80 bg-slate-200 p-4 shadow-sm backdrop-blur md:mx-0 md:mt-0 md:h-screen md:w-80 md:rounded-none md:border-y-0 md:border-l-0 md:border-r md:bg-slate/65 md:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white">
          <Sparkles className="size-4" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Chat with AI
          </p>
          <p className="text-sm font-semibold text-slate-900">AI Studio</p>
        </div>
      </div>

      <button
        onClick={createChat}
        disabled={loading}
        className="w-full rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Creating..." : "+ New Chat"}
      </button>

      <div className="mt-6">
        <p className="mb-2 px-2 text-xs font-medium uppercase tracking-[0.1em] text-slate-500">
          Recent
        </p>
        <ChatList chats={chats} onChanged={loadChats} />
      </div>
    </aside>
  )
}
