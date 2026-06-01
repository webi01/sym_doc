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
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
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
  isMobileOpen,
  onMobileClose,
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

  const sidebarContent = (
    <>
      <div className="p-4 border-b-4 border-foreground bg-dots flex items-center gap-2">
        <Button
          onClick={onNewChat}
          className="flex-1 bg-accent text-black hover:bg-white font-sans font-black text-sm uppercase tracking-widest rounded-none border-2 border-foreground brutal-shadow-hover transition-all h-11"
        >
          <Plus className="w-5 h-5 mr-2" />
          Initialize Session
        </Button>
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="md:hidden p-2 border-2 border-foreground hover:bg-foreground hover:text-background transition-colors h-11 w-11 flex items-center justify-center shrink-0"
          >
            <span className="text-lg leading-none">&times;</span>
          </button>
        )}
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
                  <div className="absolute right-0 top-10 z-100 bg-background border-4 border-foreground rounded-none py-0 min-w-35 flex flex-col divide-y-2 divide-foreground brutal-shadow">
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
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="w-75 border-r-4 border-foreground bg-background hidden md:flex flex-col z-10 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isMobileOpen && (
        <div className="fixed inset-x-0 top-14 bottom-14 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-4/5 max-w-xs border-r-4 border-foreground bg-background flex flex-col brutal-shadow">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
