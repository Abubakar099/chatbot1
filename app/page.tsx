export default function Page() {
  return (
    <div className="bg-black/100 grid h-[calc(100vh-3rem)] place-items-center rounded-3xl border border-slate-200/70  p-6 shadow-sm backdrop-blur md:h-[calc(100vh-4rem)]">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.14em] text-white/100">
          CHATBOT
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white/100">
          Start a new conversation
        </h1>
        <p className="mt-3 text-sm text-white/100">
          Start chatting with Chatbot, Ask anything and get instant responses!
        </p>
      </div>
    </div>
  )
}
