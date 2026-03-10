"use client"

import { type Dispatch, type SetStateAction, useState } from "react"
import { ArrowUp } from "lucide-react"
import { type ChatMessage } from "./message-list"

type Props = {
  chatId: string
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>
}

export default function ChatInput({ chatId, setMessages }: Props) {
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)

  async function send() {
    const message = input.trim()

    if (!message || isSending) return

    setIsSending(true)

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message
    }

    const assistantMessageId = crypto.randomUUID()

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantMessageId, role: "assistant", content: "" }
    ])

    setInput("")

    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({
        chatId,
        message
      })
    })

    if (!res.ok || !res.body) {
      setIsSending(false)
      return
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    let aiText = ""

    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      aiText += decoder.decode(value, { stream: true })

      setMessages((prev) =>
        prev.map((item) =>
          item.id === assistantMessageId
            ? { ...item, content: aiText }
            : item
        )
      )
    }

    window.dispatchEvent(new CustomEvent("chat-updated"))
    setIsSending(false)
  }

  return (
    <div className="mx-auto mt-3 w-full max-w-3xl">
      <div className="flex items-end gap-3 rounded-3xl border border-slate-200 bg-white/90 p-3 shadow-sm backdrop-blur">
        <textarea
          className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none placeholder:text-slate-400"
          rows={1}
          placeholder="Ask Gemini"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              void send()
            }
          }}
        />

        <button
          onClick={send}
          disabled={!input.trim() || isSending}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <ArrowUp className="size-4" />
        </button>
      </div>
      <p className="mt-2 px-2 text-center text-xs text-slate-500">
        Gemini can make mistakes. Verify important details.
      </p>
    </div>
  )
}
