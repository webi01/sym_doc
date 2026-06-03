"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { authClient } from "@/lib/auth-client";
import type { Prompt } from "@/types/prompt";

function StudioContent() {
  const searchParams = useSearchParams();
  const { data: session, isPending: authPending } = authClient.useSession();
  const promptId = searchParams.get("promptId");
  const teamId = searchParams.get("teamId");
  const [initialPrompt, setInitialPrompt] = useState<Prompt | null>(null);
  const [promptLoaded, setPromptLoaded] = useState(!promptId);

  const isGuest = authPending ? null : !session?.user;

  useEffect(() => {
    if (!promptId) return;
    fetch(`/api/prompts/${promptId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((prompt) => {
        if (prompt) setInitialPrompt(prompt);
      })
      .catch(() => {})
      .finally(() => setPromptLoaded(true));
  }, [promptId]);

  if (!promptLoaded || isGuest === null) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent to-accent/60 flex items-center justify-center text-accent-foreground font-black text-xs animate-pulse">
            S
          </div>
          <p className="text-muted-foreground font-sans font-semibold text-xs tracking-wider uppercase">Loading Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <ChatLayout
      initialMessages={[]}
      initialPrompt={initialPrompt}
      isGuest={isGuest}
      teamId={teamId}
    />
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen bg-background">
          <p className="text-muted-foreground font-sans font-semibold text-xs tracking-wider uppercase animate-pulse">Loading...</p>
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}