"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { authClient } from "@/lib/auth-client";
import type { Prompt } from "@/types/prompt";

function ChatContent() {
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const promptId = searchParams.get("promptId");
  const [initialPrompt, setInitialPrompt] = useState<Prompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // session is undefined while loading, null/object once resolved
  const sessionLoaded = session !== undefined;
  const isGuest = sessionLoaded ? !session?.user : null;

  useEffect(() => {
    if (!promptId) {
      setIsLoading(false);
      return;
    }
    fetch(`/api/prompts/${promptId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((prompt) => { if (prompt) setInitialPrompt(prompt); })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [promptId]);

  // Wait for both the prompt fetch AND the session to resolve before mounting
  // ChatLayout, so it receives stable isGuest and initialPrompt on first render.
  if (isLoading || isGuest === null) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-56px)]">
        <p className="text-muted-foreground font-mono">Loading...</p>
      </div>
    );
  }

  return (
    <ChatLayout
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
        <div className="flex items-center justify-center h-[calc(100dvh-56px)]">
          <p className="text-muted-foreground font-mono">Loading...</p>
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
