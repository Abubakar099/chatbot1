import { prisma } from "../../lib/prisma"
import { NextResponse } from "next/server"

export const runtime = "nodejs"

export async function GET() {
  try {
    const chats = await prisma.chat.findMany({
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(chats)
  } catch (error) {
    console.error("GET /api/chats failed:", error)
    return NextResponse.json(
      { error: "Failed to load chats" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const { title } = await req.json()

    const chat = await prisma.chat.create({
      data: {
        title: title || "New Chat"
      }
    })

    return NextResponse.json(chat, { status: 201 })
  } catch (error) {
    console.error("POST /api/chats failed:", error)
    return NextResponse.json(
      { error: "Failed to create chat" },
      { status: 500 }
    )
  }
}
