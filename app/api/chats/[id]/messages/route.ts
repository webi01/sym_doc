import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getChatById, createMessage, getChatMessages } from "@/lib/chats-db";
import { streamAIResponse } from "@/lib/ai";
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
  const body = await request.json();
  const { content } = body;

  if (!content) {
    return NextResponse.json({ error: "Message content is required" }, { status: 400 });
  }

  const chat = await getChatById(id, auth.user.id);
  if (!chat) {
    return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  }

  // Fetch custom keys
  const settingsCol = db.collection("user_settings");
  const userSettings = await settingsCol.findOne({ userId: auth.user.id });
  const customKeys = userSettings ? {
    openaiKey: userSettings.openaiKey,
    anthropicKey: userSettings.anthropicKey,
    geminiKey: userSettings.geminiKey,
    preferredModel: userSettings.preferredModel,
  } : undefined;

  const userMessage = await createMessage(id, auth.user.id, "user", content);

  const recentMessages = await getChatMessages(id, 20);
  const conversationHistory = recentMessages
    .filter((m) => m.id !== userMessage.id)
    .map((m) => ({ role: m.role, content: m.content }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        let assistantContent = "";
        
        for await (const chunk of streamAIResponse(
          chat.systemPromptSnapshot,
          conversationHistory,
          content,
          customKeys
        )) {
          assistantContent += chunk;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
        }

        const assistantMessage = await createMessage(id, auth.user.id, "assistant", assistantContent);
        
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, messageId: assistantMessage.id })}\n\n`));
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
