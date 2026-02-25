import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getPromptById, updatePrompt, deletePrompt } from "@/lib/prompts-db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json(prompt);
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

  const prompt = await updatePrompt(id, auth.user.id, body);

  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found or unauthorized" }, { status: 404 });
  }

  return NextResponse.json(prompt);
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
  const deleted = await deletePrompt(id, auth.user.id);

  if (!deleted) {
    return NextResponse.json({ error: "Prompt not found or unauthorized" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
