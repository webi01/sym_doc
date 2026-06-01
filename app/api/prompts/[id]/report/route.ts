import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let body: { reason?: string } = {};
  
  try {
    body = await request.json();
  } catch {
    // Empty body is okay, reason can be optional
  }

  const reason = body.reason?.trim() || "";

  try {
    const reportsCollection = db.collection("prompt_reports");
    await reportsCollection.insertOne({
      promptId: id,
      userId: auth.user.id,
      userEmail: auth.user.email,
      reason,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save report:", error);
    return NextResponse.json({ error: "Failed to save report" }, { status: 500 });
  }
}
