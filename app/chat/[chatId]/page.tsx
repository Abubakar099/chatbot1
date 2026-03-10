"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import MessageList from "../../components/chat/message-list"
import ChatInput from "../../components/chat/chat-input"
import { type ChatMessage } from "../../components/chat/message-list"

export default function ChatPage() {
  const params = useParams<{ chatId: string }>()
  const [chatId, setChatId] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])

  useEffect(() => {
    if (!params?.chatId) return

    setChatId(params.chatId)

    fetch(`/api/chats/${params.chatId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data.messages ?? []))
      .catch(() => setMessages([]))
  }, [params])

  if (!chatId) {
    return null
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col rounded-3xl border border-slate-200/70 bg-white/55 p-4 shadow-sm backdrop-blur md:h-[calc(100vh-4rem)] md:p-6">
      <div className="mx-auto mb-4 w-full max-w-3xl border-b border-slate-200/70 pb-3">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
          CHATBOT
        </p>
      </div>
      <MessageList messages={messages} />
      <ChatInput chatId={chatId} setMessages={setMessages} />
    </div>
  )
}
