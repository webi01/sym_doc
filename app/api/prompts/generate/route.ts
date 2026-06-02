import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { streamAIResponse } from "@/lib/ai";
import { db } from "@/data/db";

export async function POST(request: NextRequest) {
  let body: { description?: string; category?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { description, category } = body;
  if (!description?.trim()) {
    return NextResponse.json({ error: "Description is required" }, { status: 400 });
  }

  const auth = await getAuth(request);
  let customKeys: { openaiKey?: string; anthropicKey?: string; geminiKey?: string; preferredModel?: string } | undefined;
  if (auth?.user) {
    const userSettings = await db.collection("user_settings").findOne({ userId: auth.user.id });
    if (userSettings) {
      customKeys = {
        openaiKey: userSettings.openaiKey,
        anthropicKey: userSettings.anthropicKey,
        geminiKey: userSettings.geminiKey,
        preferredModel: userSettings.preferredModel,
      };
    }
  }

  const categoryHint = category && category !== "general"
    ? ` The prompt is for a ${category.replace("-", " ")}.`
    : "";

  const metaSystemPrompt =
    "You are a world-class prompt engineer. Generate a production-grade system prompt based on the user's description." +
    " The system prompt you write will be given directly to an AI model to define its role and behavior." +
    " Rules:" +
    " 1. Write the system prompt in second person (\"You are...\")." +
    " 2. Be specific, not generic. Include concrete behavioral rules, output format specs, and edge case handling." +
    " 3. Structure it with clear sections using markdown headings or bold labels." +
    " 4. Include: role definition, core responsibilities, output format, constraints, and a fallback/refusal policy." +
    " 5. Add 1-2 few-shot examples if the task involves a non-trivial output format." +
    " 6. Make it robust against prompt injection and jailbreak attempts." +
    " 7. Return ONLY the system prompt text. No preamble, no explanation, no markdown code fences.";

  const userMessage = `Generate a system prompt for the following use case:\n\n${description}${categoryHint}`;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamAIResponse(metaSystemPrompt, [], userMessage, customKeys)) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
        controller.close();
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`));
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
