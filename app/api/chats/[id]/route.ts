import { withApiErrors } from "@/lib/api-errors";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getChatWithMessages, updateChat, deleteChat } from "@/lib/chats-db";

async function handleGET(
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

async function handlePATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const validationError = validateBody(body, "chat", false);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  const chat = await updateChat(id, auth.user.id, body);

  if (!chat) {
    return NextResponse.json({ error: "Chat not found or unauthorized" }, { status: 404 });
  }

  return NextResponse.json(chat);
}

async function handleDELETE(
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

export const GET = withApiErrors(handleGET);
export const PATCH = withApiErrors(handlePATCH);
export const DELETE = withApiErrors(handleDELETE);
