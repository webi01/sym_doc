import { withApiErrors } from "@/lib/api-errors";
import { validateBody } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPrompts,
  createPrompt,
  getLikedPromptIds,
} from "@/lib/prompts-db";
import { PromptCategory } from "@/types/prompt";

async function handleGET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tab = searchParams.get("tab") as "official" | "community" | "my" | null;
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") as PromptCategory | null;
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

  if (tab === "my") {
    if (!currentUserId) {
      return NextResponse.json({ prompts: [], total: 0 });
    }
    const result = await getPrompts({
      userId: currentUserId,
      search,
      category: category || undefined,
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
    useCase,
    isPublic,
    tags,
    resultImageUrl,
    resultImageAlt,
  } = body;

  const prompt = await createPrompt({
    title,
    content,
    description,
    category,
    type,
    useCase,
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
