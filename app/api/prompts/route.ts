import { withApiErrors } from "@/lib/api-errors";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPrompts,
  createPrompt,
  isPromptLikedByUser,
  getLikedPromptIds,
} from "@/lib/prompts-db";
import { getUserRoleInTeam } from "@/lib/teams-db";
import { PromptCategory, ArtifactType } from "@/types/prompt";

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

async function handleGET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tab = searchParams.get("tab") as "official" | "community" | "my" | "team" | null;
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") as PromptCategory | null;
  const type = searchParams.get("type") as ArtifactType | null;
  const teamId = searchParams.get("teamId") || undefined;
  const sort = searchParams.get("sort") as
    | "popular"
    | "newest"
    | "copies"
    | null;
  const hasImage = searchParams.get("hasImage") === "true";
  const isPublicParam = searchParams.get("isPublic");
  const isPublic = isPublicParam === "true" ? true : isPublicParam === "false" ? false : undefined;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  const auth = await getAuth(request);
  const currentUserId = auth?.user?.id;

  // Security Check for Team prompts
  if (teamId) {
    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const role = await getUserRoleInTeam(teamId, currentUserId);
    if (!role) {
      return NextResponse.json({ error: "Access denied. You are not a member of this team." }, { status: 403 });
    }
  }

  if (tab === "my") {
    if (!currentUserId) {
      return NextResponse.json({ prompts: [], total: 0 });
    }
    const result = await getPrompts({
      userId: currentUserId,
      search,
      category: category || undefined,
      type: type || undefined,
      teamId: teamId || undefined,
      sort: sort || undefined,
      page,
      limit,
      hasImage,
      isPublic,
    });

    // Batch liked-status lookup: 1 query instead of N
    const likedIds = await getLikedPromptIds(result.prompts.map((p) => p.id), currentUserId);
    const enrichedPrompts = result.prompts.map((p) => ({ ...p, liked: likedIds.has(p.id) }));

    return NextResponse.json(
      { prompts: enrichedPrompts, total: result.total },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  }

  const result = await getPrompts({
    tab: tab === "official" || tab === "community" ? tab : undefined,
    search,
    category: category || undefined,
    type: type || undefined,
    teamId: teamId || undefined,
    sort: sort || undefined,
    page,
    limit,
    hasImage,
  });

  // Batch liked-status lookup: 1 query instead of N
  const likedIds = currentUserId
    ? await getLikedPromptIds(result.prompts.map((p) => p.id), currentUserId)
    : new Set<string>();
  const enrichedPrompts = result.prompts.map((p) => ({ ...p, liked: likedIds.has(p.id) }));

  return NextResponse.json(
    { prompts: enrichedPrompts, total: result.total },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}

async function handlePOST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const validationError = validateBody(body, "prompt", true);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
  const {
    title,
    content,
    description,
    category,
    type,
    teamId,
    isPublic,
    tags,
    resultImageUrl,
    resultImageAlt,
  } = body;

  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 },
    );
  }

  // Security Check for Team Assignment
  if (teamId) {
    const role = await getUserRoleInTeam(teamId, auth.user.id);
    if (!role) {
      return NextResponse.json(
        { error: "Access denied. You are not a member of this team." },
        { status: 403 }
      );
    }
  }

  const imageError = validateResultImage(resultImageUrl);
  if (imageError) return imageError;

  const prompt = await createPrompt({
    title,
    content,
    description,
    category,
    type: type || "system-message",
    teamId: teamId || null,
    isPublic: isPublic || false,
    tags: tags || [],
    resultImageUrl,
    resultImageAlt,
    authorId: auth.user.id,
    authorName: auth.user.name || auth.user.email?.split("@")[0] || "Anonymous",
  });

  return NextResponse.json(prompt, { status: 201 });
}

export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
