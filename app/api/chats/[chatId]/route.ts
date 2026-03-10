import { prisma } from "../../../lib/prisma"
import { NextResponse } from "next/server"

export const runtime = "nodejs"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params

    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: { messages: true }
    })

    if (!chat)
      return NextResponse.json({ error: "Not found" }, { status: 404 })

    return NextResponse.json(chat)
  } catch (error) {
    console.error("GET /api/chats/[chatId] failed:", error)
    return NextResponse.json({ error: "Failed to load chat" }, { status: 500 })
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const { title } = await req.json()

    const chat = await prisma.chat.update({
      where: { id: chatId },
      data: { title }
    })

    return NextResponse.json(chat)
  } catch (error) {
    console.error("PATCH /api/chats/[chatId] failed:", error)
    return NextResponse.json(
      { error: "Failed to rename chat" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params

    await prisma.chat.delete({
      where: { id: chatId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/chats/[chatId] failed:", error)
    return NextResponse.json(
      { error: "Failed to delete chat" },
      { status: 500 }
    )
  }
}
