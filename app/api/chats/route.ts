import { withApiErrors } from "@/lib/api-errors";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getChats, createChat } from "@/lib/chats-db";

async function handleGET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const chats = await getChats(auth.user.id);

  return NextResponse.json(chats);
}

async function handlePOST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const validationError = validateBody(body, "chat", true);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
  const { title, loadedPromptId, systemPromptSnapshot, contextFiles } = body;

  const chat = await createChat(auth.user.id, {
    title,
    contextFiles,
    loadedPromptId,
    systemPromptSnapshot,
  });

  return NextResponse.json(chat, { status: 201 });
}

export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
