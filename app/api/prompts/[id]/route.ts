import { withApiErrors } from "@/lib/api-errors";
import { canReadPrompt, forViewer } from "@/lib/prompt-access";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPromptById,
  updatePrompt,
  deletePrompt,
  isPromptLikedByUser,
} from "@/lib/prompts-db";

async function handleGET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  const auth = await getAuth(request);
  let liked = false;
  if (auth && auth.user) {
    liked = await isPromptLikedByUser(id, auth.user.id);
  }

  if (!canReadPrompt(prompt, auth?.user?.id)) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json({ ...forViewer(prompt, auth?.user?.id), liked }, {
    headers: {
      "Cache-Control": "private, no-store",
    }
  });
}

async function handlePATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const validationError = validateBody(body, "prompt", false);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  const existingPrompt = await getPromptById(id);
  if (!existingPrompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  if (existingPrompt.authorId !== auth.user.id) {
    return NextResponse.json(
      { error: "Unauthorized. You do not have permission to edit this prompt." },
      { status: 403 }
    );
  }

  const prompt = await updatePrompt(id, auth.user.id, body);

  if (!prompt) {
    return NextResponse.json(
      { error: "Failed to update prompt" },
      { status: 400 },
    );
  }

  return NextResponse.json(prompt);
}

async function handleDELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existingPrompt = await getPromptById(id);
  if (!existingPrompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  if (existingPrompt.authorId !== auth.user.id) {
    return NextResponse.json(
      { error: "Unauthorized. Only the owner can delete this prompt." },
      { status: 403 }
    );
  }

  const deleted = await deletePrompt(id, auth.user.id);

  if (!deleted) {
    return NextResponse.json(
      { error: "Failed to delete prompt" },
      { status: 400 },
    );
  }

  return NextResponse.json({ success: true });
}

export const GET = withApiErrors(handleGET);
export const PATCH = withApiErrors(handlePATCH);
export const DELETE = withApiErrors(handleDELETE);
