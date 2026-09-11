import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handleGET(req: Request) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Math.min(100000, Math.floor(Number(searchParams.get("page")) || 1)));
    const limit = Math.max(1, Math.min(100, Math.floor(Number(searchParams.get("limit")) || 20)));
    const search = (searchParams.get("search") || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const tab = searchParams.get("tab") || "all";

    const query: Record<string, unknown> = {};
    
    if (tab === "official") {
      query.isOfficial = true;
    } else if (tab === "community") {
      query.isOfficial = false;
      query.isPublic = true;
    } else if (tab === "private") {
      query.isPublic = false;
      query.isOfficial = false;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const promptsCollection = db.collection("prompts");
    const skip = (page - 1) * limit;

    const [prompts, total] = await Promise.all([
      promptsCollection
        .find(query, { projection: { title: 1, authorName: 1, category: 1, isOfficial: 1, isPublic: 1, likes: 1, copyCount: 1 } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      promptsCollection.countDocuments(query),
    ]);

    const mappedPrompts = prompts.map(p => ({
      ...p,
      id: p._id.toString(),
      _id: undefined,
    }));

    return NextResponse.json({ prompts: mappedPrompts, total });
  } catch (error) {
    console.error("Admin GET prompts error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

async function handlePOST(req: Request) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, content, description, category } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    const promptsCollection = db.collection("prompts");
    
    const now = Date.now();
    const result = await promptsCollection.insertOne({
      title,
      content,
      description: description || "",
      category: category || "general",
      type: "system-message",
      teamId: null,
      isOfficial: true,
      authorId: null,
      authorName: "SYMDOC",
      isPublic: true,
      likes: 0,
      copyCount: 0,
      tags: [],
      hasImage: false,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error("Admin POST prompt error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
