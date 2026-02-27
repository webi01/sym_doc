"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { authClient } from "@/lib/auth-client";
import type { Chat } from "@/types/chat";
import type { Prompt } from "@/types/prompt";

function ChatContent() {
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const promptId = searchParams.get("promptId");
  const [initialChat, setInitialChat] = useState<Chat | null>(null);
  const [initialPrompt, setInitialPrompt] = useState<Prompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isGuest = !session?.user;

  useEffect(() => {
    const loadData = async () => {
      if (promptId && !isGuest) {
        try {
          const response = await fetch(`/api/prompts/${promptId}`);
          if (response.ok) {
            const prompt = await response.json();
            setInitialPrompt(prompt);
            const chatResponse = await fetch("/api/chats", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: `Refining: ${prompt.title}`,
                loadedPromptId: prompt.id,
                systemPromptSnapshot: prompt.content,
              }),
            });
            if (chatResponse.ok) {
              const chat = await chatResponse.json();
              setInitialChat(chat);
            }
          }
        } catch (error) {
          console.error("Failed to load prompt:", error);
        }
      } else if (promptId && isGuest) {
        const response = await fetch(`/api/prompts/${promptId}`);
        if (response.ok) {
          const prompt = await response.json();
          setInitialPrompt(prompt);
        }
      }
      setIsLoading(false);
    };

    loadData();
  }, [promptId, isGuest]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-64px)]">
        <p className="text-muted-foreground font-mono">Loading...</p>
      </div>
    );
  }

  return (
    <ChatLayout
      initialChat={initialChat}
      initialMessages={[]}
      initialPrompt={initialPrompt}
      isGuest={isGuest}
    />
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[calc(100dvh-64px)]">
          <p className="text-muted-foreground font-mono">Loading...</p>
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
