import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getChatWithMessages, updateChat, deleteChat } from "@/lib/chats-db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const chat = await getChatWithMessages(id, auth.user.id);

  if (!chat) {
    return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  }

  return NextResponse.json(chat);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const chat = await updateChat(id, auth.user.id, body);

  if (!chat) {
    return NextResponse.json({ error: "Chat not found or unauthorized" }, { status: 404 });
  }

  return NextResponse.json(chat);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const deleted = await deleteChat(id, auth.user.id);

  if (!deleted) {
    return NextResponse.json({ error: "Chat not found or unauthorized" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
