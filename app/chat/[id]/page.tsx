"use client";

import { use, useEffect, Suspense } from "react";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

function ChatContent({ params }: ChatPageProps) {
  const router = useRouter();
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
      <div className="flex items-center justify-center h-[calc(100dvh-56px)] bg-dots">
        <p className="text-muted-foreground font-mono">Loading...</p>
      </div>
    );
  }

  return (
    <ChatLayout
      activeChatId={id}
      isGuest={false}
    />
  );
}

export default function DynamicChatPage({ params }: ChatPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[calc(100dvh-56px)] bg-dots">
          <p className="text-muted-foreground font-mono">Loading...</p>
        </div>
      }
    >
      <ChatContent params={params} />
    </Suspense>
  );
}
