import { withApiErrors } from "@/lib/api-errors";
import { getAuth } from "@/lib/auth";
import { canReadPrompt } from "@/lib/prompt-access";
import { getPromptById } from "@/lib/prompts-db";
import { NextRequest, NextResponse } from "next/server";
import { incrementCopyCount } from "@/lib/prompts-db";

async function handlePOST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  const { id } = await params;
  const prompt = await getPromptById(id);
  if (!prompt || !await canReadPrompt(prompt, auth?.user?.id)) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  
  await incrementCopyCount(id);

  return NextResponse.json({ success: true });
}

export const POST = withApiErrors(handlePOST);
