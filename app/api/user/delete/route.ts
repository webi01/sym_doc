import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

export async function DELETE(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = auth.user.id;

  try {
    // Delete user settings
    await db.collection("user_settings").deleteOne({ userId });
    
    // Delete user prompts
    await db.collection("prompts").deleteMany({ userId });
    
    // Delete user from Better Auth tables
    await db.collection("session").deleteMany({ userId });
    await db.collection("account").deleteMany({ userId });
    await db.collection("user").deleteOne({ id: userId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete user account:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
