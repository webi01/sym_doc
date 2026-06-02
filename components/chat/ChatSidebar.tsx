"use client";

import { useState, useEffect } from "react";
import { Chat } from "@/types/chat";
import { Button } from "@/components/ui/button";
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  MoreVertical,
} from "lucide-react";
import { toast } from "sonner";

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

function groupChatsByDate(chats: Chat[]): { label: string; items: Chat[] }[] {
  const now = Date.now();
  const groups: Record<string, Chat[]> = {
    Today: [],
    Yesterday: [],
    "This week": [],
    Older: [],
  };

  for (const chat of chats) {
    const diff = now - chat.updatedAt;
    const days = diff / (1000 * 60 * 60 * 24);
    if (days < 1) groups["Today"].push(chat);
    else if (days < 2) groups["Yesterday"].push(chat);
    else if (days < 7) groups["This week"].push(chat);
    else groups["Older"].push(chat);
  }

  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }));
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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!menuOpenId) return;
    const handler = () => setMenuOpenId(null);
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpenId]);

  const startEditing = (chat: Chat) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
    setConfirmDeleteId(null);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim());
      toast.success("Session renamed");
    }
    setEditingId(null);
  };

  const cancelEdit = () => setEditingId(null);

  const groups = groupChatsByDate(chats);

  const sidebarContent = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b-4 border-foreground bg-dots shrink-0 flex items-center gap-2">
        <Button
          onClick={onNewChat}
          className="flex-1 bg-accent text-black hover:bg-white font-sans font-black text-sm uppercase tracking-widest rounded-none border-2 border-foreground brutal-shadow-hover transition-all h-10"
        >
          <Plus className="w-4 h-4 mr-2 shrink-0" />
          New Chat
        </Button>
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            aria-label="Close sessions sidebar"
            className="md:hidden p-2 border-2 border-foreground hover:bg-foreground hover:text-background transition-colors h-10 w-10 flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:border-accent"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto py-2 min-h-0">
        {isLoading ? (
          <div className="px-4 py-8 text-center text-foreground/50 font-mono font-bold uppercase tracking-widest text-[10px]">
            <span className="inline-block animate-spin mr-2">⚙</span> Loading...
          </div>
        ) : isGuest ? (
          <div className="mx-3 mt-4 p-4 text-center border-2 border-dashed border-foreground/20">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 text-foreground/30" />
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/40 leading-relaxed">
              Sign in to save and revisit your sessions
            </p>
          </div>
        ) : chats.length === 0 ? (
          <div className="mx-3 mt-4 p-4 text-center border-2 border-dashed border-foreground/20">
            <Plus className="w-6 h-6 mx-auto mb-2 text-foreground/30" />
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/40 leading-relaxed">
              No sessions yet — start one to begin engineering prompts
            </p>
          </div>
        ) : (
          <div className="space-y-4 px-2 py-1">
            {groups.map(({ label, items }) => (
              <div key={label}>
                {/* Group label */}
                <p className="px-2 mb-1 text-[9px] font-black font-mono uppercase tracking-widest text-foreground/35">
                  {label}
                </p>

                <div className="space-y-1">
                  {items.map((chat) => {
                    const isActive = currentChatId === chat.id;
                    const isEditing = editingId === chat.id;
                    const isConfirmingDelete = confirmDeleteId === chat.id;
                    const hasPrompt = !!chat.systemPromptSnapshot;

                    return (
                      <div
                        key={chat.id}
                        className={`group relative rounded-none border-2 transition-all ${
                          isActive
                            ? "bg-foreground text-background border-foreground"
                            : "bg-background text-foreground border-transparent hover:border-foreground/40"
                        }`}
                      >
                        {isEditing ? (
                          /* Rename input */
                          <div className="flex items-center gap-1.5 px-2 py-2">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEdit(chat.id);
                                if (e.key === "Escape") cancelEdit();
                              }}
                              aria-label="Rename session"
                              className="flex-1 min-w-0 bg-transparent border-b-2 border-accent outline-none text-sm font-sans font-bold pb-0.5"
                              autoFocus
                            />
                            <button
                              onClick={() => saveEdit(chat.id)}
                              className="shrink-0 p-1 hover:text-accent transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="shrink-0 p-1 hover:text-accent transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : isConfirmingDelete ? (
                          /* Delete confirmation */
                          <div className="px-3 py-2.5">
                            <p className="text-[10px] font-mono font-bold uppercase tracking-widest mb-2 text-destructive">
                              Delete this session?
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  onDeleteChat(chat.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="flex-1 py-1 text-[10px] font-mono font-black uppercase tracking-widest bg-destructive text-white border border-destructive hover:bg-red-700 transition-colors"
                              >
                                Delete
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className={`flex-1 py-1 text-[10px] font-mono font-black uppercase tracking-widest border transition-colors ${
                                  isActive
                                    ? "border-background/40 hover:bg-background/10"
                                    : "border-foreground/30 hover:bg-foreground/5"
                                }`}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Normal row */
                          <div
                            onClick={() => onSelectChat(chat.id)}
                            className="flex items-center gap-2 px-2 py-2.5 cursor-pointer"
                          >
                            {isActive && (
                              <span
                                className="absolute left-0 top-2 bottom-2 w-1 bg-accent"
                                aria-hidden="true"
                              />
                            )}
                            <MessageSquare
                              className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-background/60" : "text-foreground/40"}`}
                            />

                            <span className="flex-1 min-w-0 text-sm font-sans font-semibold truncate leading-tight">
                              {chat.title}
                            </span>

                            {/* Prompt indicator */}
                            {hasPrompt && (
                              <span title="Has system prompt">
                                <FileText
                                  className={`w-3 h-3 shrink-0 ${isActive ? "text-background/50" : "text-accent"}`}
                                />
                              </span>
                            )}

                            {/* 3-dot menu trigger */}
                            <div
                              className="relative shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() =>
                                  setMenuOpenId(
                                    menuOpenId === chat.id ? null : chat.id,
                                  )
                                }
                                aria-label={`Open actions for ${chat.title}`}
                                className={`p-1 transition-colors focus-visible:outline-none focus-visible:text-accent ${
                                  isActive
                                    ? "text-background/60 hover:text-background"
                                    : "text-foreground/40 hover:text-foreground"
                                }`}
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>

                              {menuOpenId === chat.id && (
                                <div className="absolute right-0 top-full mt-1 z-50 bg-background border-2 border-foreground brutal-shadow min-w-32 flex flex-col">
                                  <button
                                    onClick={() => {
                                      startEditing(chat);
                                      setMenuOpenId(null);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-mono font-bold uppercase tracking-wide text-foreground hover:bg-accent hover:text-black transition-colors border-b border-foreground/10"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 shrink-0" />
                                    Rename
                                  </button>
                                  <button
                                    onClick={() => {
                                      setConfirmDeleteId(chat.id);
                                      setMenuOpenId(null);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-mono font-bold uppercase tracking-wide text-destructive hover:bg-destructive hover:text-white transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="w-64 border-r-4 border-foreground bg-background hidden md:flex flex-col shrink-0 z-10">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-x-0 top-14 bottom-0 z-50 md:hidden">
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
