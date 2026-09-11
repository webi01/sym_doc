import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { streamAIResponse } from "@/lib/ai";
import { db } from "@/data/db";

async function handlePOST(request: NextRequest) {
  let body: { prompt?: string; systemPromptOverride?: string } = {};
  try {
    body = await request.json();
  } catch {


    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body) || Object.entries(body).some(([key, value]) => key !== "messages" && value !== undefined && typeof value !== "string")) {
    return new Response(JSON.stringify({ error: "Invalid request fields" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }

  const promptToImprove = body.prompt ?? "";
  if (!promptToImprove.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  // Check if authenticated to load custom BYOK settings
  const auth = await getAuth(request);
  let customKeys: { openaiKey?: string; anthropicKey?: string; geminiKey?: string; preferredModel?: string } | undefined;
  if (auth?.user) {
    const settingsCol = db.collection("user_settings");
    const userSettings = await settingsCol.findOne({ userId: auth.user.id });
    if (userSettings) {
      customKeys = {
        openaiKey: userSettings.openaiKey,
        anthropicKey: userSettings.anthropicKey,
        geminiKey: userSettings.geminiKey,
        preferredModel: userSettings.preferredModel,
      };
    }
  }

  const metaSystemPrompt = body.systemPromptOverride ??
    "You are an expert prompt engineer. Your task is to analyze the system prompt provided by the user and optimize it " +
    "for clarity, conciseness, structural organization (headings, lists, or XML tags if appropriate), and robustness " +
    "against prompt injection / adversarial jailbreaks. Return ONLY the optimized prompt text directly. " +
    "Do not include any conversational preamble, notes, markdown block wrappers, or explanation whatsoever. Just output the refined prompt.";

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamAIResponse(
          metaSystemPrompt,
          [],
          promptToImprove,
          customKeys
        )) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
        controller.close();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

export const POST = withApiErrors(handlePOST);
