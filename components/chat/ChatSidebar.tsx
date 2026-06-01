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
    <aside className="w-[300px] border-r-4 border-foreground bg-background hidden md:flex flex-col z-10">
      <div className="p-4 border-b-4 border-foreground bg-dots">
        <Button
          onClick={onNewChat}
          className="w-full bg-accent text-black hover:bg-white font-sans font-black text-sm uppercase tracking-widest rounded-none border-2 border-foreground brutal-shadow-hover transition-all h-12"
        >
          <Plus className="w-5 h-5 mr-2" />
          Initialize Session
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <div className="p-4 text-center text-foreground font-mono font-bold uppercase tracking-widest text-xs">
            <span className="inline-block animate-spin mr-2">⚙</span> LOADING...
          </div>
        ) : isGuest ? (
          <div className="p-4 text-center text-foreground/50 border-2 border-dashed border-foreground/20 font-mono font-bold uppercase tracking-widest text-[10px]">
            AUTHENTICATE TO ACCESS SESSION REGISTRY
          </div>
        ) : chats.length === 0 ? (
          <div className="p-4 text-center text-foreground/50 border-2 border-dashed border-foreground/20 font-mono font-bold uppercase tracking-widest text-[10px]">
            EMPTY REGISTRY
          </div>
        ) : (
          <div className="space-y-3">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`group relative p-3 border-2 border-foreground rounded-none cursor-pointer transition-all ${
                  currentChatId === chat.id
                    ? "bg-foreground text-background brutal-shadow-sm"
                    : "bg-background text-foreground hover:brutal-shadow-hover"
                }`}
              >
                {editingId === chat.id ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => saveEdit(chat.id)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(chat.id)}
                    className={`w-full border-b-2 outline-none font-sans font-black uppercase tracking-tighter text-sm pb-1 ${currentChatId === chat.id ? "bg-foreground text-background border-background" : "bg-transparent text-foreground border-foreground"}`}
                    autoFocus
                  />
                ) : (
                  <div 
                    onClick={() => onSelectChat(chat.id)}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <MessageSquare className={`w-4 h-4 shrink-0 ${currentChatId === chat.id ? "text-background/70" : "text-foreground/50"}`} />
                      <span className="text-sm font-sans font-black uppercase tracking-tighter truncate">{chat.title}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId(menuOpenId === chat.id ? null : chat.id);
                        }}
                        className={`p-1 border-2 border-transparent hover:border-accent transition-colors ${currentChatId === chat.id ? "text-background" : "text-foreground"}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {menuOpenId === chat.id && !editingId && (
                  <div className="absolute right-0 top-10 z-[100] bg-background border-4 border-foreground rounded-none py-0 min-w-[140px] flex flex-col divide-y-2 divide-foreground brutal-shadow">
                    <button
                      onClick={() => startEditing(chat)}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide hover:bg-accent hover:text-black flex items-center gap-3 transition-colors text-foreground"
                    >
                      <Edit2 className="w-4 h-4" />
                      RENAME
                    </button>
                    <button
                      onClick={() => {
                        onDeleteChat(chat.id);
                        setMenuOpenId(null);
                      }}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide bg-destructive text-destructive-foreground hover:bg-red-700 flex items-center gap-3 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      DELETE
                    </button>
                  </div>
                )}

                {!editingId && (
                  <p className={`text-[10px] font-mono font-bold uppercase tracking-widest mt-2 ml-7 ${currentChatId === chat.id ? "text-background/70" : "text-foreground/50"}`}>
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
