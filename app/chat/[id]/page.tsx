"use client";

import { use, useEffect, Suspense } from "react";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { authClient } from "@/lib/auth-client";
import { useSearchParams, useRouter } from "next/navigation";

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

function ChatContent({ params }: ChatPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const teamId = searchParams.get("teamId");
  const { id } = use(params);
  const { data: session, isPending: authPending } = authClient.useSession();

  const isGuest = authPending ? null : !session?.user;

  // If a guest tries to access a specific chat ID, redirect them to the guest chat root
  useEffect(() => {
    if (isGuest) {
      router.replace("/chat");
    }
  }, [isGuest, router]);

  if (isGuest === null || isGuest) {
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
      activeChatId={id}
      isGuest={false}
      teamId={teamId}
    />
  );
}

export default function DynamicChatPage({ params }: ChatPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen bg-background">
          <p className="text-muted-foreground font-sans font-semibold text-xs tracking-wider uppercase animate-pulse">Loading...</p>
        </div>
      }
    >
      <ChatContent params={params} />
    </Suspense>
  );
}