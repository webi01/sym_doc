import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Delete from auth tables
    await Promise.all([
      db.collection("user").deleteOne({ id }),
      db.collection("session").deleteMany({ userId: id }),
      db.collection("account").deleteMany({ userId: id }),
    ]);

    // Delete from app tables
    await Promise.all([
      db.collection("chats").deleteMany({ userId: id }),
      db.collection("messages").deleteMany({ userId: id }),
      db.collection("user_settings").deleteOne({ userId: id }),
      db.collection("prompt_likes").deleteMany({ userId: id }),
      
      // Delete private prompts
      db.collection("prompts").deleteMany({ authorId: id, isPublic: false }),
      
      // Anonymize public prompts
      db.collection("prompts").updateMany(
        { authorId: id, isPublic: true },
        { $set: { authorId: null, authorName: "Deleted User" } }
      ),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin DELETE user error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}