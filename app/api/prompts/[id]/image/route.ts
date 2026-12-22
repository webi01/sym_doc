import { withApiErrors } from "@/lib/api-errors";
import { canReadPrompt } from "@/lib/prompt-access";
import { getAuth } from "@/lib/auth";
import { getPromptById } from "@/lib/prompts-db";
import { NextRequest, NextResponse } from "next/server";

async function handleGET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const prompt = await getPromptById(id);
    const auth = await getAuth(request);
    if (!prompt || !prompt.resultImageUrl || !canReadPrompt(prompt, auth?.user?.id)) {
      return new NextResponse(null, { status: 404 });
    }

    const match = prompt.resultImageUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) {
      return new NextResponse(null, { status: 400 });
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, "base64");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": mimeType,
        // The page requests a new URL whenever the prompt changes.
        "Cache-Control": prompt.isPublic || prompt.isOfficial ? "private, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
