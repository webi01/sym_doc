import { withApiErrors } from "@/lib/api-errors";
import { canReadPrompt } from "@/lib/prompt-access";
import { getPromptById } from "@/lib/prompts-db";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { toggleLike } from "@/lib/prompts-db";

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
  if (!prompt || !await canReadPrompt(prompt, auth?.user?.id)) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  const result = await toggleLike(id, auth.user.id);

  return NextResponse.json(result);
}

export const POST = withApiErrors(handlePOST);
