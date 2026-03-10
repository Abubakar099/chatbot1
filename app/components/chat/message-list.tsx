import { useEffect, useRef } from "react"
import MessageItem from "./message-item"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
}

type Props = {
  messages: ChatMessage[]
}

export default function MessageList({ messages }: Props) {
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className="flex-1 overflow-y-auto px-2 pb-8">
      {messages.length === 0 ? (
        <div className="mx-auto mt-20 max-w-2xl px-4">
          <p className="text-center text-2xl font-semibold tracking-tight text-slate-700">
            Ask anything from Khan
          </p>
          <p className="mt-2 text-center text-sm text-slate-500">
            Write a prompt to start your conversation.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-2">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              role={message.role}
              content={message.content}
            />
          ))}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
