"use client";

import { useState, useEffect } from "react";
import { Chat } from "@/types/chat";
import { Prompt } from "@/types/prompt";
import { ChatSidebar } from "./ChatSidebar";
import { ChatPanel } from "./ChatPanel";
import { PromptPanel } from "./PromptPanel";

interface ChatLayoutProps {
  initialMessages?: { role: "user" | "assistant"; content: string; id: string; createdAt: number }[];
  initialPrompt?: Prompt | null;
  isGuest?: boolean;
}

export function ChatLayout({ initialMessages, initialPrompt, isGuest }: ChatLayoutProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState(initialMessages || []);
  const [loadedPrompt, setLoadedPrompt] = useState<Prompt | null>(initialPrompt || null);
  const [systemPrompt, setSystemPrompt] = useState(initialPrompt?.content || "");
  const [isLoading, setIsLoading] = useState(!isGuest);
  const [isMobilePromptOpen, setIsMobilePromptOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (isGuest) {
      setIsLoading(false);
      return;
    }
    const init = async () => {
      await loadChats();
      if (initialPrompt) {
        await createNewChat(initialPrompt);
      }
    };
    init();
  // Run once on mount. isGuest and initialPrompt are stable because the parent
  // (chat/page.tsx) waits for session + prompt to resolve before mounting this.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadChats = async () => {
    try {
      const response = await fetch("/api/chats");
      if (response.ok) {
        const data = await response.json();
        setChats(data);
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createNewChat = async (promptToLoad?: Prompt) => {
    try {
      const body: { title?: string; loadedPromptId?: string; systemPromptSnapshot?: string } = {};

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
        setChats((prev) => [newChat, ...prev]);
        setCurrentChat(newChat);
        setMessages([]);
        setLoadedPrompt(promptToLoad || null);
        setSystemPrompt(promptToLoad?.content || "");
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    }
  };

  const selectChat = async (chatId: string) => {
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
    }
  };

  const deleteChat = async (chatId: string) => {
    try {
      const response = await fetch(`/api/chats/${chatId}`, { method: "DELETE" });
      if (response.ok) {
        setChats((prev) => prev.filter((c) => c.id !== chatId));
        if (currentChat?.id === chatId) {
          const remaining = chats.filter((c) => c.id !== chatId);
          if (remaining.length > 0) {
            selectChat(remaining[0].id);
          } else {
            setCurrentChat(null);
            setMessages([]);
          }
        }
      }
    } catch (error) {
      console.error("Failed to delete chat:", error);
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
        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, title: newTitle } : c))
        );
        if (currentChat?.id === chatId) {
          setCurrentChat((prev) => (prev ? { ...prev, title: newTitle } : null));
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

  const addMessage = (message: { role: "user" | "assistant"; content: string; id: string; createdAt: number }) => {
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
        onSelectChat={(id) => { selectChat(id); setIsMobileSidebarOpen(false); }}
        onNewChat={() => { createNewChat(); setIsMobileSidebarOpen(false); }}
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
                    systemPromptSnapshot: prompt.content 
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
            await fetch(`/api/prompts/${loadedPrompt.id}/copy`, { method: "POST" });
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
