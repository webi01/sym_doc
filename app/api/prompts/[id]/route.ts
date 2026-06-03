import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPromptById,
  updatePrompt,
  deletePrompt,
  isPromptLikedByUser,
} from "@/lib/prompts-db";

function validateResultImage(resultImageUrl: unknown) {
  if (!resultImageUrl || typeof resultImageUrl !== "string") return null;

  if (!resultImageUrl.startsWith("data:image/") || !resultImageUrl.includes(";base64,")) {
    return NextResponse.json(
      { error: "Result image must be a PNG, JPG, WEBP, or GIF upload" },
      { status: 400 },
    );
  }

  if (resultImageUrl.length > 6_000_000) {
    return NextResponse.json(
      { error: "Result image must be smaller than 3MB" },
      { status: 400 },
    );
  }

  return null;
}

export async function GET(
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

  return NextResponse.json({ ...prompt, liked });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const imageError = validateResultImage(body.resultImageUrl);
  if (imageError) return imageError;

  const prompt = await updatePrompt(id, auth.user.id, body);

  if (!prompt) {
    return NextResponse.json(
      { error: "Prompt not found or unauthorized" },
      { status: 404 },
    );
  }

  return NextResponse.json(prompt);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const deleted = await deletePrompt(id, auth.user.id);

  if (!deleted) {
    return NextResponse.json(
      { error: "Prompt not found or unauthorized" },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true });
}
