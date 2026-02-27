import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getPrompts, createPrompt } from "@/lib/prompts-db";
import { PromptCategory } from "@/types/prompt";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tab = searchParams.get("tab") as "official" | "community" | "my" | null;
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") as PromptCategory | null;
  const sort = searchParams.get("sort") as "popular" | "newest" | "copies" | null;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  if (tab === "my") {
    const auth = await getAuth(request);
    if (!auth?.user) {
      return NextResponse.json({ prompts: [], total: 0 });
    }
    const result = await getPrompts({
      userId: auth.user.id,
      search,
      category: category || undefined,
      sort: sort || undefined,
      page,
      limit,
    });
    return NextResponse.json(result);
  }

  const result = await getPrompts({
    tab: tab === "official" || tab === "community" ? tab : undefined,
    search,
    category: category || undefined,
    sort: sort || undefined,
    page,
    limit,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, content, description, category, isPublic, tags } = body;

  if (!title || !content) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const prompt = await createPrompt({
    title,
    content,
    description,
    category,
    isPublic,
    tags,
    authorId: auth.user.id,
    authorName: auth.user.name || auth.user.email?.split("@")[0] || "Anonymous",
  });

  return NextResponse.json(prompt, { status: 201 });
}
