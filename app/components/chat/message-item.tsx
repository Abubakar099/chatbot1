type Props = {
  role: "user" | "assistant"
  content: string
}

export default function MessageItem({ role, content }: Props) {
  const isUser = role === "user"

  return (
    <div className={`flex px-1 py-2 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-7 md:max-w-[75%] ${
          isUser
            ? "bg-slate-900 text-white shadow-sm"
            : "bg-white/75 text-slate-800 ring-1 ring-slate-200 backdrop-blur"
        }`}
      >
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  )
}
