"use client";

import { useState, useEffect, useRef, useCallback } from "react";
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

export function ChatLayout({
  initialMessages,
  initialPrompt,
  isGuest,
  activeChatId = null,
}: ChatLayoutProps) {
  const router = useRouter();
  const cachedChats = useRef<Chat[] | null>(null);
  const cachedActiveChat = useRef<(Chat & { messages?: ChatLayoutProps["initialMessages"] }) | null>(null);
  const isCreatingChatRef = useRef(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState(initialMessages || []);
  const [loadedPrompt, setLoadedPrompt] = useState<Prompt | null>(
    initialPrompt || null,
  );
  const [systemPrompt, setSystemPrompt] = useState(
    initialPrompt?.content || "",
  );
  const [isLoading, setIsLoading] = useState(!isGuest);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isMobilePromptOpen, setIsMobilePromptOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // The signed-in user's saved prompts, shown in the sidebar
  const [savedPrompts, setSavedPrompts] = useState<Prompt[]>([]);
  const [savedPromptsLoading, setSavedPromptsLoading] = useState(false);

  const loadSavedPrompts = useCallback(async () => {
    if (isGuest) return;
    setSavedPromptsLoading(true);
    try {
      const res = await fetch("/api/prompts?tab=my");
      if (res.ok) setSavedPrompts((await res.json()).prompts || []);
    } catch (err) {
      console.error("Failed to load saved prompts", err);
    } finally {
      setSavedPromptsLoading(false);
    }
  }, [isGuest]);

  useEffect(() => {
    loadSavedPrompts();
  }, [loadSavedPrompts]);

  const loadPrompt = async (promptId: string) => {
    try {
      const res = await fetch(`/api/prompts/${promptId}`);
      if (!res.ok) throw new Error("Prompt request failed");
      const prompt: Prompt = await res.json();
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
      toast.success(`Loaded: ${prompt.title}`);
    } catch (error) {
      console.error("Failed to load prompt:", error);
      toast.error("Failed to load prompt");
    }
  };

  const startNewPrompt = () => {
    // Start a separate chat rather than wiping the prompt in the current one.
    if (currentChat) {
      createNewChat();
      return;
    }
    setLoadedPrompt(null);
    setSystemPrompt("");
  };

  useEffect(() => {
    if (isGuest) {
      setIsLoading(false);
      return;
    }
    const init = async () => {
      const loadedChats = await loadChats();
      
      if (activeChatId) {
        const exists = loadedChats.some((c) => c.id === activeChatId) || cachedActiveChat.current?.id === activeChatId;
        if (exists) {
          await selectChat(activeChatId);
        } else {
          router.replace("/chat");
        }
      } else {
        if (initialPrompt) {
          await createNewChat(initialPrompt);
        } else {
          setCurrentChat(null);
          setMessages([]);
          setSystemPrompt("");
          setLoadedPrompt(null);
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
        cachedChats.current = data;
        return data;
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setIsLoading(false);
    }
    return [];
  };

  const createNewChat = async (promptToLoad?: Prompt, firstMessage?: string) => {
    if (isCreatingChatRef.current) return;
    isCreatingChatRef.current = true;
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
      } else if (firstMessage) {
        // Truncate first message to form a title
        const title = firstMessage.length > 40 ? firstMessage.substring(0, 40) + "..." : firstMessage;
        body.title = title;
        // Sending from a blank studio must not discard a prompt already written in the panel.
        if (!currentChat && systemPrompt) {
          body.systemPromptSnapshot = systemPrompt;
          if (loadedPrompt) body.loadedPromptId = loadedPrompt.id;
        }
      }

      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const newChat = await response.json();
        cachedActiveChat.current = newChat; // Cache the created chat
        setChats((prev) => {
          const updated = [newChat, ...prev];
          cachedChats.current = updated;
          return updated;
        });
        setCurrentChat(newChat);
        setMessages([]);
        setLoadedPrompt(promptToLoad || null);
        setSystemPrompt(newChat.systemPromptSnapshot || "");
        
        router.push(`/chat/${newChat.id}`);
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    } finally {
      isCreatingChatRef.current = false;
    }
  };

  const selectChat = async (chatId: string) => {
    if (cachedActiveChat.current && cachedActiveChat.current.id === chatId) {
      setCurrentChat(cachedActiveChat.current);
      setMessages(cachedActiveChat.current.messages || []);
      setSystemPrompt(cachedActiveChat.current.systemPromptSnapshot || "");
      setLoadedPrompt(null);
      return;
    }

    setIsChatLoading(true);
    try {
      const response = await fetch(`/api/chats/${chatId}`);
      if (response.ok) {
        const data = await response.json();
        cachedActiveChat.current = data; // Cache loaded chat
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
    cachedChats.current = remainingChats;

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
      cachedChats.current = previousChats;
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
          cachedChats.current = updated;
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
      if (cachedActiveChat.current && cachedActiveChat.current.id === currentChat.id) {
        cachedActiveChat.current.systemPromptSnapshot = newPrompt;
      }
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
      const withoutStreaming = prev.filter((m) => m.id !== "streaming");
      const updated = [...withoutStreaming, message];
      if (cachedActiveChat.current && cachedActiveChat.current.id === currentChat?.id) {
        cachedActiveChat.current.messages = updated;
      }
      return updated;
    });
  };

  return (
    <div className="fixed inset-0 h-screen w-full bg-background z-40 overflow-hidden flex">
      <ChatSidebar
        chats={chats}
        currentChatId={currentChat?.id || null}
        onSelectChat={(id) => {
          router.push(`/chat/${id}`);
          setIsMobileSidebarOpen(false);
        }}
        onNewChat={(firstMessage) => {
          createNewChat(undefined, firstMessage);
          setIsMobileSidebarOpen(false);
        }}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        isLoading={isLoading}
        isGuest={isGuest}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
        savedPrompts={savedPrompts}
        savedPromptsLoading={savedPromptsLoading}
        onSelectPrompt={loadPrompt}
        onNewPrompt={startNewPrompt}
      />

      <ChatPanel
        chat={currentChat}
        activeChatId={activeChatId}
        messages={messages}
        onSendMessage={addMessage}
        onRetry={() => {
          setMessages((prev) => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg && lastMsg.role === "assistant") {
              const updated = prev.slice(0, -1);
              if (cachedActiveChat.current && cachedActiveChat.current.id === currentChat?.id) {
                cachedActiveChat.current.messages = updated;
              }
              return updated;
            }
            return prev;
          });
        }}
        systemPrompt={systemPrompt}
        onTogglePrompt={() => setIsMobilePromptOpen(!isMobilePromptOpen)}
        onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        isGuest={isGuest}
        onNewChat={isGuest ? undefined : (firstMessage) => createNewChat(undefined, firstMessage)}
        isLoading={isChatLoading}
        isLayoutLoading={isLoading}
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
        onSaveSuccess={async (prompt) => {
          setLoadedPrompt(prompt);
          loadSavedPrompts();
          if (currentChat) {
            setCurrentChat((prev) => {
              if (!prev) return null;
              return { ...prev, loadedPromptId: prompt.id };
            });
            await fetch(`/api/chats/${currentChat.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ loadedPromptId: prompt.id }),
            }).catch(console.error);
          }
        }}
        onLoadPrompt={loadPrompt}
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
