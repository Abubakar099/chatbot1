"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Pencil, Trash2 } from "lucide-react"
import { type ChatSummary } from "./chat-list"

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "the",
  "to",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with"
])

function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function extractKeywords(text: string) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !STOP_WORDS.has(word))

  return [...new Set(words)].slice(0, 3)
}

function sanitizeTitle(title: string) {
  const reduced = title
    .split(/\s+/)
    .filter((word) => {
      const cleaned = word.toLowerCase().replace(/[^a-z0-9]/g, "")
      return cleaned && !STOP_WORDS.has(cleaned)
    })
    .join(" ")
    .trim()

  return reduced || title
}

function renderTitleWithHighlights(title: string, isActive: boolean) {
  const sanitizedTitle = sanitizeTitle(title)
  const keywords = extractKeywords(sanitizedTitle)

  if (!keywords.length) {
    return sanitizedTitle
  }

  const keywordSet = new Set(keywords)
  const pattern = new RegExp(`(${keywords.map(escapeRegExp).join("|")})`, "gi")

  return sanitizedTitle.split(pattern).map((part, index) => {
    if (keywordSet.has(part.toLowerCase())) {
      return (
        <mark
          key={`${part}-${index}`}
          className={`rounded px-1 ${isActive ? "bg-black text-white" : "bg-slate-300 text-black"
            }`}
        >
          {part}
        </mark>
      )
    }

    return <span key={`${part}-${index}`}>{part}</span>
  })
}

type Props = {
  chat: ChatSummary
  onChanged: () => void | Promise<void>
}

export default function ChatItem({ chat, onChanged }: Props) {
  const pathname = usePathname()
  const isActive = pathname === `/chat/${chat.id}`

  async function deleteChat() {
    await fetch(`/api/chats/${chat.id}`, {
      method: "DELETE"
    })

    await onChanged()
  }

  async function renameChat() {
    const title = prompt("Rename chat", chat.title)

    if (!title) return

    await fetch(`/api/chats/${chat.id}`, {
      method: "PATCH",
      body: JSON.stringify({ title })
    })

    await onChanged()
  }

  return (
    <div
      className={`group flex items-center justify-between rounded-xl px-2 py-1.5 transition bg-gray-300 ${isActive ? "bg-slate-900 text-white" : "hover:bg-slate-100"
        }`}
    >
      <Link
        href={`/chat/${chat.id}`}
        className="line-clamp-1 flex-1 px-2 py-1 text-sm font-medium  transition-opacity group-hover:opacity-100"
      >
        {renderTitleWithHighlights(chat.title || "New Chat", isActive)}
      </Link>

      <div className="ml-2 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100">
        <button
          onClick={renameChat}
          className={`rounded-md p-1.5 transition ${isActive ? "hover:bg-slate-200" : "hover:bg-slate-200"
            }`}
          aria-label="Rename chat"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          onClick={deleteChat}
          className={`rounded-md p-1.5 transition ${isActive ? "hover:bg-white/20" : "hover:bg-slate-200"
            }`}
          aria-label="Delete chat"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
