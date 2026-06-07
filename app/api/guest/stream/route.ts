import { NextRequest } from "next/server";
import { streamAIResponse } from "@/lib/ai";

/**
 * Guest streaming: no auth, no persistence.
 * Body: { systemPrompt: string, messages: { role, content }[], content: string }
 * Streams AI reply in same SSE format as POST /api/chats/[id]/messages.
 */
export async function POST(request: NextRequest) {
  let body: { systemPrompt?: string; messages?: { role: string; content: string }[]; content?: string; contextText?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  let systemPrompt = body.systemPrompt ?? "";
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const content = body.content;
  const contextText = body.contextText;

  if (contextText) {
    systemPrompt += `\n\n[USER PROVIDED BACKGROUND CONTEXT]\n${contextText}\n[/USER PROVIDED BACKGROUND CONTEXT]`;
  }

  if (typeof content !== "string" || !content.trim()) {
    return new Response(JSON.stringify({ error: "Message content is required" }), { status: 400 });
  }

  const conversationHistory = messages
    .filter((m) => m.role && m.content)
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamAIResponse(
          systemPrompt,
          conversationHistory,
          content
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
