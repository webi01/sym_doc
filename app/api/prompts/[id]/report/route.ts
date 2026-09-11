import { getPromptById } from "@/lib/prompts-db";
import { canReadPrompt } from "@/lib/prompt-access";
import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handlePOST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const prompt = await getPromptById(id);
  if (!prompt || !await canReadPrompt(prompt, auth.user.id)) return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  let body: { reason?: string } = {};
  
  try {
    body = await request.json();
  } catch {
    // Empty body is okay, reason can be optional
  }

  if (!body || (body.reason !== undefined && typeof body.reason !== "string")) return NextResponse.json({ error: "Invalid reason" }, { status: 400 });
  const reason = body.reason?.trim().slice(0, 2000) || "";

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

export const POST = withApiErrors(handlePOST);
