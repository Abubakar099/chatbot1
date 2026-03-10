import { prisma } from "../../lib/prisma"
import { model } from "../../lib/gemini"

export const runtime = "nodejs"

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

function buildTitleFromMessage(message: string) {
  const normalized = message.replace(/\s+/g, " ").trim()

  if (!normalized) {
    return "New Chat"
  }

  const reduced = normalized
    .split(" ")
    .filter((word) => {
      const cleaned = word.toLowerCase().replace(/[^a-z0-9]/g, "")
      return cleaned && !STOP_WORDS.has(cleaned)
    })
    .join(" ")
    .trim()

  const title = reduced || normalized

  return title.length > 72 ? `${title.slice(0, 69)}...` : title
}

export async function POST(req: Request) {
  try {
    const { chatId, message } = await req.json()

    if (typeof chatId !== "string" || !chatId.trim()) {
      return new Response(JSON.stringify({ error: "chatId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      })
    }

    if (typeof message !== "string" || !message.trim()) {
      return new Response(JSON.stringify({ error: "message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      })
    }

    const existingChat = await prisma.chat.findUnique({
      where: { id: chatId }
    })

    if (!existingChat) {
      return new Response(JSON.stringify({ error: "Chat not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      })
    }

    const trimmedMessage = message.trim()

    await prisma.message.create({
      data: {
        chatId,
        role: "user",
        content: trimmedMessage
      }
    })

    if (!existingChat.title || existingChat.title === "New Chat") {
      await prisma.chat.update({
        where: { id: chatId },
        data: { title: buildTitleFromMessage(trimmedMessage) }
      })
    }

    const messages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" }
    })

    const history = messages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }))

    const chat = model.startChat({ history })

    const result = await chat.sendMessageStream(trimmedMessage)

    const encoder = new TextEncoder()

    let fullText = ""

    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text()
          fullText += text

          controller.enqueue(encoder.encode(text))
        }

        await prisma.message.create({
          data: {
            chatId,
            role: "assistant",
            content: fullText
          }
        })

        controller.close()
      }
    })

    return new Response(stream)
  } catch (error) {
    console.error("POST /api/chat failed:", error)
    return new Response("Failed to generate response", { status: 500 })
  }
}
