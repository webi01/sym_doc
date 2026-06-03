"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Chat } from "@/types/chat";
import { Prompt } from "@/types/prompt";
import { ChatSidebar } from "./ChatSidebar";
import { ChatPanel } from "./ChatPanel";
import { PromptPanel } from "./PromptPanel";
import { toast } from "sonner";

interface ChatLayoutProps {
  initialMessages?: {
    role: "user" | "assistant";
    content: string;
    id: string;
    createdAt: number;
  }[];
  initialPrompt?: Prompt | null;
  isGuest?: boolean;
  activeChatId?: string | null;
}

// Client-side cache for chats to prevent sidebar reloading on dynamic route navigation
let cachedChats: Chat[] | null = null;

export function ChatLayout({
  initialMessages,
  initialPrompt,
  isGuest,
  activeChatId = null,
}: ChatLayoutProps) {
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>(cachedChats || []);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState(initialMessages || []);
  const [loadedPrompt, setLoadedPrompt] = useState<Prompt | null>(
    initialPrompt || null,
  );
  const [systemPrompt, setSystemPrompt] = useState(
    initialPrompt?.content || "",
  );
  const [isLoading, setIsLoading] = useState(!cachedChats && !isGuest);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isMobilePromptOpen, setIsMobilePromptOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (isGuest) {
      setIsLoading(false);
      return;
    }
    const init = async () => {
      const loadedChats = await loadChats();
      
      if (activeChatId) {
        const exists = loadedChats.some((c) => c.id === activeChatId);
        if (exists) {
          await selectChat(activeChatId);
        } else {
          if (loadedChats.length > 0) {
            router.replace(`/chat/${loadedChats[0].id}`);
          } else {
            await createNewChat();
          }
        }
      } else {
        if (initialPrompt) {
          await createNewChat(initialPrompt);
        } else if (loadedChats.length > 0) {
          router.replace(`/chat/${loadedChats[0].id}`);
        } else {
          await createNewChat();
        }
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest]);

  useEffect(() => {
    if (activeChatId && currentChat?.id !== activeChatId) {
      selectChat(activeChatId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChatId]);

  const loadChats = async (): Promise<Chat[]> => {
    try {
      const response = await fetch("/api/chats");
      if (response.ok) {
        const data: Chat[] = await response.json();
        setChats(data);
        cachedChats = data;
        return data;
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setIsLoading(false);
    }
    return [];
  };

  const createNewChat = async (promptToLoad?: Prompt) => {
    try {
      const body: {
        title?: string;
        loadedPromptId?: string;
        systemPromptSnapshot?: string;
      } = {};

      if (promptToLoad) {
        body.title = `Refining: ${promptToLoad.title}`;
        body.loadedPromptId = promptToLoad.id;
        body.systemPromptSnapshot = promptToLoad.content;
      }

      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const newChat = await response.json();
        setChats((prev) => {
          const updated = [newChat, ...prev];
          cachedChats = updated;
          return updated;
        });
        setCurrentChat(newChat);
        setMessages([]);
        setLoadedPrompt(promptToLoad || null);
        setSystemPrompt(promptToLoad?.content || "");
        
        router.push(`/chat/${newChat.id}`);
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    }
  };

  const selectChat = async (chatId: string) => {
    setIsChatLoading(true);
    try {
      const response = await fetch(`/api/chats/${chatId}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentChat(data);
        setMessages(data.messages || []);
        setSystemPrompt(data.systemPromptSnapshot || "");
        setLoadedPrompt(null);
      }
    } catch (error) {
      console.error("Failed to load chat:", error);
    } finally {
      setIsChatLoading(false);
    }
  };

  const deleteChat = async (chatId: string) => {
    const previousChats = chats;
    const previousCurrentChat = currentChat;
    const previousMessages = messages;
    const previousSystemPrompt = systemPrompt;
    const previousLoadedPrompt = loadedPrompt;
    const remainingChats = previousChats.filter((c) => c.id !== chatId);

    setChats(remainingChats);
    cachedChats = remainingChats;

    if (currentChat?.id === chatId) {
      if (remainingChats.length > 0) {
        router.push(`/chat/${remainingChats[0].id}`);
      } else {
        router.push("/chat");
      }
    }

    try {
      const response = await fetch(`/api/chats/${chatId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete request failed");
      }

      toast.success("Session deleted");
    } catch (error) {
      console.error("Failed to delete chat:", error);
      setChats(previousChats);
      cachedChats = previousChats;
      setCurrentChat(previousCurrentChat);
      setMessages(previousMessages);
      setSystemPrompt(previousSystemPrompt);
      setLoadedPrompt(previousLoadedPrompt);
      toast.error("Failed to delete session");
    }
  };

  const renameChat = async (chatId: string, newTitle: string) => {
    try {
      const response = await fetch(`/api/chats/${chatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (response.ok) {
        setChats((prev) => {
          const updated = prev.map((c) => (c.id === chatId ? { ...c, title: newTitle } : c));
          cachedChats = updated;
          return updated;
        });
        if (currentChat?.id === chatId) {
          setCurrentChat((prev) =>
            prev ? { ...prev, title: newTitle } : null,
          );
        }
      }
    } catch (error) {
      console.error("Failed to rename chat:", error);
    }
  };

  const updateSystemPrompt = async (newPrompt: string) => {
    setSystemPrompt(newPrompt);
    if (currentChat) {
      try {
        await fetch(`/api/chats/${currentChat.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ systemPromptSnapshot: newPrompt }),
        });
      } catch (error) {
        console.error("Failed to update system prompt:", error);
      }
    }
  };

  const addMessage = (message: {
    role: "user" | "assistant";
    content: string;
    id: string;
    createdAt: number;
  }) => {
    setMessages((prev) => {
      if (message.id === "streaming") {
        const withoutStreaming = prev.filter((m) => m.id !== "streaming");
        return [...withoutStreaming, message];
      }
      const withoutStreaming = prev.filter((m) => m.id !== "streaming");
      return [...withoutStreaming, message];
    });
  };

  return (
    <div className="flex h-[calc(100dvh-56px)] w-full bg-background overflow-hidden">
      <ChatSidebar
        chats={chats}
        currentChatId={currentChat?.id || null}
        onSelectChat={(id) => {
          router.push(`/chat/${id}`);
          setIsMobileSidebarOpen(false);
        }}
        onNewChat={() => {
          createNewChat();
          setIsMobileSidebarOpen(false);
        }}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        isLoading={isLoading}
        isGuest={isGuest}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      <ChatPanel
        chat={currentChat}
        messages={messages}
        onSendMessage={addMessage}
        systemPrompt={systemPrompt}
        onTogglePrompt={() => setIsMobilePromptOpen(!isMobilePromptOpen)}
        onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        isGuest={isGuest}
        onNewChat={isGuest ? undefined : () => createNewChat()}
        isLoading={isChatLoading}
        onLoadPromptFromChat={(content) => {
          setSystemPrompt(content);
          setLoadedPrompt(null);
          if (currentChat) {
            fetch(`/api/chats/${currentChat.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ systemPromptSnapshot: content }),
            }).catch(console.error);
          }
        }}
      />

      <PromptPanel
        systemPrompt={systemPrompt}
        onChange={updateSystemPrompt}
        loadedPrompt={loadedPrompt}
        isAuthenticated={!isGuest}
        onLoadPrompt={async (promptId) => {
          try {
            const response = await fetch(`/api/prompts/${promptId}`);
            if (response.ok) {
              const prompt = await response.json();
              setLoadedPrompt(prompt);
              setSystemPrompt(prompt.content);
              if (currentChat) {
                await fetch(`/api/chats/${currentChat.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    loadedPromptId: prompt.id,
                    systemPromptSnapshot: prompt.content,
                  }),
                });
              }
            }
          } catch (error) {
            console.error("Failed to load prompt:", error);
          }
        }}
        onCopy={async () => {
          if (loadedPrompt) {
            await fetch(`/api/prompts/${loadedPrompt.id}/copy`, {
              method: "POST",
            });
          }
        }}
        isMobileOpen={isMobilePromptOpen}
        onMobileClose={() => setIsMobilePromptOpen(false)}
        onLoadGeneratedPrompt={(content) => {
          setSystemPrompt(content);
          setLoadedPrompt(null);
          if (currentChat) {
            fetch(`/api/chats/${currentChat.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ systemPromptSnapshot: content }),
            }).catch(console.error);
          }
        }}
      />
    </div>
  );
}
