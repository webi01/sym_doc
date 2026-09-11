import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { streamAIResponse } from "@/lib/ai";
import { db } from "@/data/db";

async function handlePOST(request: NextRequest) {
  let body: { description?: string; category?: string; type?: string; contextText?: string } = {};
  try {
    body = await request.json();
  } catch {


    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body) || Object.entries(body).some(([key, value]) => key !== "messages" && value !== undefined && typeof value !== "string")) {
    return new Response(JSON.stringify({ error: "Invalid request fields" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }

  const { description, category, type = "system-message", contextText } = body;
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

  const typeHint = type === "task-template" 
    ? " The artifact should be a structured Task Template with variable placeholders like {{variable_name}}."
    : type === "ai-skill"
    ? " The artifact should be an AI Skill, which provides a highly specific set of instructions, reusable guidelines, or a precise workflow for a single focused capability."
    : " The artifact should be a comprehensive System Persona message.";

  const categoryHint = category && category !== "general"
    ? ` The prompt is for a ${category.replace("-", " ")}.`
    : "";

  const metaSystemPrompt =
    `You are a world-class prompt engineer. Generate a production-grade ${type.replace("-", " ")} based on the user's description.` +
    typeHint +
    " The text you write will be given directly to an AI model to define its behavior." +
    " Rules:" +
    " 1. Be specific, not generic. Include concrete behavioral rules, output format specs, and edge case handling." +
    " 2. Structure it with clear sections using markdown headings or bold labels." +
    " 3. Make it robust against prompt injection and jailbreak attempts." +
    " 4. If the user's description and context lack critical information to build a high-quality artifact, DO NOT generate the prompt. Instead, start your response exactly with the prefix \`NEEDS_INFO:\` followed by 1-3 extremely concise, direct questions as a bulleted list to gather what you need. Do not explain yourself." +
    " 5. If you have enough context, return ONLY the final output text. No preamble, no explanation, no markdown code fences.";

  const userMessage = `Generate the ${type.replace("-", " ")} for the following use case:\n\n${description}${categoryHint}${contextText ? `\n\nBackground Context provided by user:\n\n${contextText}` : ""}`;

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

export const POST = withApiErrors(handlePOST);
