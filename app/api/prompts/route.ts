import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getPrompts,
  createPrompt,
  isPromptLikedByUser,
} from "@/lib/prompts-db";
import { PromptCategory } from "@/types/prompt";

const ALLOWED_RESULT_IMAGE_PREFIXES = [
  "data:image/png;base64,",
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/webp;base64,",
  "data:image/gif;base64,",
];

function validateResultImage(resultImageUrl: unknown) {
  if (!resultImageUrl || typeof resultImageUrl !== "string") return null;

  if (
    !ALLOWED_RESULT_IMAGE_PREFIXES.some((prefix) =>
      resultImageUrl.startsWith(prefix),
    )
  ) {
    return NextResponse.json(
      { error: "Result image must be a PNG, JPG, WEBP, or GIF upload" },
      { status: 400 },
    );
  }

  if (resultImageUrl.length > 1_500_000) {
    return NextResponse.json(
      { error: "Result image must be smaller than 1MB" },
      { status: 400 },
    );
  }

  return null;
}

export async function GET(request: NextRequest) {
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
    });

    // Enrich with liked status
    const enrichedPrompts = await Promise.all(
      result.prompts.map(async (p) => ({
        ...p,
        liked: await isPromptLikedByUser(p.id, currentUserId),
      })),
    );

    return NextResponse.json({ prompts: enrichedPrompts, total: result.total });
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

  // Enrich with liked status if user is logged in
  const enrichedPrompts = currentUserId
    ? await Promise.all(
        result.prompts.map(async (p) => ({
          ...p,
          liked: await isPromptLikedByUser(p.id, currentUserId),
        })),
      )
    : result.prompts.map((p) => ({ ...p, liked: false }));

  return NextResponse.json({ prompts: enrichedPrompts, total: result.total });
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    title,
    content,
    description,
    category,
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

  const imageError = validateResultImage(resultImageUrl);
  if (imageError) return imageError;

  const prompt = await createPrompt({
    title,
    content,
    description,
    category,
    isPublic,
    tags,
    resultImageUrl,
    resultImageAlt,
    authorId: auth.user.id,
    authorName: auth.user.name || auth.user.email?.split("@")[0] || "Anonymous",
  });

  return NextResponse.json(prompt, { status: 201 });
}
