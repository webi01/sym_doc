import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getChats, createChat } from "@/lib/chats-db";

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const chats = await getChats(auth.user.id);

  return NextResponse.json(chats);
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, loadedPromptId, systemPromptSnapshot } = body;

  const chat = await createChat(auth.user.id, {
    title,
    loadedPromptId,
    systemPromptSnapshot,
  });

  return NextResponse.json(chat, { status: 201 });
}
