"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Chat } from "@/types/chat";
import { Prompt, ArtifactType } from "@/types/prompt";
import { Team } from "@/types/team";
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
  teamId?: string | null;
}

// Client-side cache for chats to prevent sidebar reloading on dynamic route navigation
let cachedChats: Chat[] | null = null;
let cachedActiveChat: any = null;

export function ChatLayout({
  initialMessages,
  initialPrompt,
  isGuest,
  activeChatId = null,
  teamId = null,
}: ChatLayoutProps) {
  const router = useRouter();
  const isCreatingChatRef = useRef(false);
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

  // Workspace additions
  const [workspaces, setWorkspaces] = useState<Team[]>([]);
  const [activeAssets, setActiveAssets] = useState<Prompt[]>([]);
  const [activeAssetsLoading, setActiveAssetsLoading] = useState(false);

  // Fetch workspaces list
  useEffect(() => {
    if (!isGuest) {
      fetch("/api/teams")
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setWorkspaces(data))
        .catch(() => {});
    }
  }, [isGuest]);

  // Load active assets for the selected workspace
  const loadActiveAssets = async () => {
    if (isGuest) return;
    setActiveAssetsLoading(true);
    try {
      const url = teamId ? `/api/prompts?teamId=${teamId}` : `/api/prompts?tab=my`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setActiveAssets(data.prompts || []);
      }
    } catch (err) {
      console.error("Failed to load workspace assets", err);
    } finally {
      setActiveAssetsLoading(false);
    }
  };

  useEffect(() => {
    loadActiveAssets();
  }, [teamId, isGuest]);

  // Select a prompt/system message/skill asset to load in Studio
  const handleSelectAsset = async (assetId: string) => {
    try {
      const res = await fetch(`/api/prompts/${assetId}`);
      if (res.ok) {
        const prompt = await res.json();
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
        toast.success(`Loaded asset: ${prompt.title}`);
      }
    } catch {
      toast.error("Failed to load asset");
    }
  };

  // Create a new asset in the current workspace context
  const handleNewAsset = (type: ArtifactType) => {
    setLoadedPrompt(null);
    setSystemPrompt("");
    toast.success(`Studio ready to engineer a new ${type.replace("-", " ")}`);
  };

  useEffect(() => {
    if (isGuest) {
      setIsLoading(false);
      return;
    }
    const init = async () => {
      const loadedChats = await loadChats();
      
      if (activeChatId) {
        const exists = loadedChats.some((c) => c.id === activeChatId) || cachedActiveChat?.id === activeChatId;
        if (exists) {
          await selectChat(activeChatId);
        } else {
          router.replace(teamId ? `/chat?teamId=${teamId}` : "/chat");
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
        
        // Prevent race condition: if we just created a chat, ensure it isn't lost due to DB read lag
        if (cachedActiveChat && !data.some(c => c.id === cachedActiveChat.id)) {
          data.unshift(cachedActiveChat);
        }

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
      }

      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const newChat = await response.json();
        cachedActiveChat = newChat; // Cache the created chat
        setChats((prev) => {
          const updated = [newChat, ...prev];
          cachedChats = updated;
          return updated;
        });
        setCurrentChat(newChat);
        setMessages([]);
        setLoadedPrompt(promptToLoad || null);
        setSystemPrompt(promptToLoad?.content || "");
        
        router.push(teamId ? `/chat/${newChat.id}?teamId=${teamId}` : `/chat/${newChat.id}`);
      }
    } catch (error) {
      console.error("Failed to create chat:", error);
    } finally {
      isCreatingChatRef.current = false;
    }
  };

  const selectChat = async (chatId: string) => {
    if (cachedActiveChat && cachedActiveChat.id === chatId) {
      setCurrentChat(cachedActiveChat);
      setMessages(cachedActiveChat.messages || []);
      setSystemPrompt(cachedActiveChat.systemPromptSnapshot || "");
      setLoadedPrompt(null);
      return;
    }

    setIsChatLoading(true);
    try {
      const response = await fetch(`/api/chats/${chatId}`);
      if (response.ok) {
        const data = await response.json();
        cachedActiveChat = data; // Cache loaded chat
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
        router.push(teamId ? `/chat/${remainingChats[0].id}?teamId=${teamId}` : `/chat/${remainingChats[0].id}`);
      } else {
        router.push(teamId ? `/chat?teamId=${teamId}` : "/chat");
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
      if (cachedActiveChat && cachedActiveChat.id === currentChat.id) {
        cachedActiveChat.systemPromptSnapshot = newPrompt;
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
      if (cachedActiveChat && cachedActiveChat.id === currentChat?.id) {
        cachedActiveChat.messages = updated;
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
          router.push(teamId ? `/chat/${id}?teamId=${teamId}` : `/chat/${id}`);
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
        
        teamId={teamId}
        workspaces={workspaces}
        activeAssets={activeAssets}
        activeAssetsLoading={activeAssetsLoading}
        onSelectAsset={handleSelectAsset}
        onNewAsset={handleNewAsset}
        onTeamUpdated={loadActiveAssets}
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
              if (cachedActiveChat && cachedActiveChat.id === currentChat?.id) {
                cachedActiveChat.messages = updated;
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
        teamId={teamId}
        workspaces={workspaces}
        onWorkspaceChange={(id) => {
          if (id === "personal") {
            router.push("/chat");
          } else {
            router.push(`/chat?teamId=${id}`);
          }
        }}
        onTeamUpdated={loadActiveAssets}
        onTeamDeleted={() => router.push("/chat")}
      />

      <PromptPanel
        systemPrompt={systemPrompt}
        onChange={updateSystemPrompt}
        loadedPrompt={loadedPrompt}
        isAuthenticated={!isGuest}
        onSaveSuccess={async (prompt) => {
          setLoadedPrompt(prompt);
          loadActiveAssets();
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
