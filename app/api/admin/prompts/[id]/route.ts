import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";
import { ObjectId } from "mongodb";

async function handlePATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();

    const allowedUpdates = ["isOfficial", "title", "content", "description", "category", "isPublic"];
    const updateData: Record<string, unknown> = {};
    
    for (const key of allowedUpdates) {
      if (body[key] !== undefined) {
        updateData[key] = body[key];
      }
    }
    
    if (updateData.isOfficial) {
        updateData.authorId = null;
        updateData.authorName = "SYMDOC";
        updateData.isPublic = true;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
    }

    updateData.updatedAt = Date.now();

    const result = await db.collection("prompts").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin PATCH prompt error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

async function handleDELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const result = await db.collection("prompts").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    // Scrub associated likes
    await db.collection("prompt_likes").deleteMany({ promptId: id });
    
    // Scrub associated reports
    await db.collection("prompt_reports").deleteMany({ promptId: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin DELETE prompt error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
export const PATCH = withApiErrors(handlePATCH);
export const DELETE = withApiErrors(handleDELETE);
