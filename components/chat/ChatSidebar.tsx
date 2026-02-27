"use client";

import { useState } from "react";
import { Chat } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare, Trash2, Edit2, MoreVertical } from "lucide-react";

interface ChatSidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  isLoading: boolean;
  isGuest?: boolean;
}

export function ChatSidebar({
  chats,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  isLoading,
  isGuest,
}: ChatSidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  const startEditing = (chat: Chat) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
    setMenuOpenId(null);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <aside className="w-60 border-r border-border bg-background flex flex-col hidden md:flex">
      <div className="p-3 border-b border-border">
        <Button
          onClick={onNewChat}
          className="w-full bg-accent text-accent-foreground hover:bg-accent/80 font-mono text-sm rounded-none"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-muted-foreground text-sm font-mono">
            Loading...
          </div>
        ) : isGuest ? (
          <div className="p-4 text-center text-muted-foreground text-sm font-mono">
            Sign in to save and list your chats
          </div>
        ) : chats.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground text-sm font-mono">
            No chats yet
          </div>
        ) : (
          <div className="py-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`group relative px-3 py-2 mx-2 my-1 rounded-none cursor-pointer transition-colors ${
                  currentChatId === chat.id
                    ? "bg-accent/10 border border-accent/30"
                    : "hover:bg-muted/50 border border-transparent"
                }`}
              >
                {editingId === chat.id ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => saveEdit(chat.id)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(chat.id)}
                    className="w-full bg-transparent border-none outline-none text-sm font-mono"
                    autoFocus
                  />
                ) : (
                  <div 
                    onClick={() => onSelectChat(chat.id)}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm font-mono truncate">{chat.title}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId(menuOpenId === chat.id ? null : chat.id);
                        }}
                        className="p-1 hover:bg-accent/10 rounded"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {menuOpenId === chat.id && !editingId && (
                  <div className="absolute right-2 top-8 z-10 bg-card border border-border rounded-none shadow-lg py-1 min-w-[120px]">
                    <button
                      onClick={() => startEditing(chat)}
                      className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-accent/10 flex items-center gap-2"
                    >
                      <Edit2 className="w-3 h-3" />
                      Rename
                    </button>
                    <button
                      onClick={() => {
                        onDeleteChat(chat.id);
                        setMenuOpenId(null);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-destructive/10 text-destructive flex items-center gap-2"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                )}

                {!editingId && (
                  <p className="text-xs text-muted-foreground font-mono mt-1 ml-6">
                    {formatDate(chat.updatedAt)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
