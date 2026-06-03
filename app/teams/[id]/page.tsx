"use client";

import { use } from "react";
import { ChatLayout } from "@/components/chat/ChatLayout";

type PageParams = Promise<{ id: string }>;

export default function TeamDetailPage({ params }: { params: PageParams }) {
  const { id: teamId } = use(params);

  return (
    <ChatLayout
      teamId={teamId}
    />
  );
}
