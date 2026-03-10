"use client"

import ChatItem from "./chat-items"

export type ChatSummary = {
  id: string
  title: string
  createdAt?: string
}

type Props = {
  chats: ChatSummary[]
  onChanged: () => void | Promise<void>
}

export default function ChatList({ chats, onChanged }: Props) {
  return (
    <div className="space-y-1.5">
      {chats.map((chat) => (
        <ChatItem key={chat.id} chat={chat} onChanged={onChanged} />
      ))}
    </div>
  )
}
