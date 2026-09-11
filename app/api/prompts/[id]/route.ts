import { withApiErrors } from "@/lib/api-errors";
import { canReadPrompt } from "@/lib/prompt-access";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPromptById,
  updatePrompt,
  deletePrompt,
  isPromptLikedByUser,
} from "@/lib/prompts-db";
import { getUserRoleInTeam } from "@/lib/teams-db";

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

  if (!await canReadPrompt(prompt, auth?.user?.id)) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json({ ...prompt, liked }, {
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
  const imageError = validateResultImage(body.resultImageUrl);
  if (imageError) return imageError;

  const existingPrompt = await getPromptById(id);
  if (!existingPrompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  let canEdit = false;
  let bypassAuthorCheck = false;

  if (existingPrompt.authorId === auth.user.id) {
    canEdit = true;
  } else if (existingPrompt.teamId) {
    const role = await getUserRoleInTeam(existingPrompt.teamId, auth.user.id);
    if (role === "owner" || role === "admin" || role === "member") {
      canEdit = true;
      bypassAuthorCheck = true;
    }
  }

  if (!canEdit) {
    return NextResponse.json(
      { error: "Unauthorized. You do not have permission to edit this prompt." },
      { status: 403 }
    );
  }

  // Prevent moving prompt to a team the user does not belong to
  if (body.teamId && body.teamId !== existingPrompt.teamId) {
    const role = await getUserRoleInTeam(body.teamId, auth.user.id);
    if (!role) {
      return NextResponse.json(
        { error: "Access denied. You are not a member of the target team." },
        { status: 403 }
      );
    }
  }

  const prompt = await updatePrompt(id, bypassAuthorCheck ? null : auth.user.id, body);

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

  let canDelete = false;
  let bypassAuthorCheck = false;

  if (existingPrompt.authorId === auth.user.id) {
    canDelete = true;
  } else if (existingPrompt.teamId) {
    const role = await getUserRoleInTeam(existingPrompt.teamId, auth.user.id);
    if (role === "owner" || role === "admin") {
      canDelete = true;
      bypassAuthorCheck = true;
    }
  }

  if (!canDelete) {
    return NextResponse.json(
      { error: "Unauthorized. Only the owner, team owners, or team admins can delete this prompt." },
      { status: 403 }
    );
  }

  const deleted = await deletePrompt(id, bypassAuthorCheck ? null : auth.user.id);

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
