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
      <div className="p-4 border-b border-border bg-card/40 shrink-0 flex items-center gap-2">
        <Button
          onClick={onNewChat}
          className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90 font-sans font-bold text-xs rounded-xl border border-accent/10 transition-all duration-200 h-9 shadow-none"
        >
          <Plus className="w-4 h-4 mr-1.5 shrink-0" />
          New Chat
        </Button>
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            aria-label="Close sessions sidebar"
            className="md:hidden p-1.5 rounded-xl border border-border bg-card hover:bg-foreground/5 transition-colors h-9 w-9 flex items-center justify-center shrink-0 focus-visible:outline-none shadow-none"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto py-2 min-h-0">
        {isLoading ? (
          <div className="px-4 py-8 text-center text-foreground/50 font-mono font-medium text-[10px]">
            <span className="inline-block animate-spin mr-2">⚙</span> Loading...
          </div>
        ) : isGuest ? (
          <div className="mx-3 mt-4 p-5 text-center border border-dashed border-border rounded-2xl bg-card/20">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 text-foreground/20" />
            <p className="text-[10px] font-sans font-semibold text-muted-foreground leading-relaxed">
              Sign in to save and revisit your sessions
            </p>
          </div>
        ) : chats.length === 0 ? (
          <div className="mx-3 mt-4 p-5 text-center border border-dashed border-border rounded-2xl bg-card/20">
            <Plus className="w-6 h-6 mx-auto mb-2 text-foreground/20" />
            <p className="text-[10px] font-sans font-semibold text-muted-foreground leading-relaxed">
              No sessions yet — start one to begin engineering prompts
            </p>
          </div>
        ) : (
          <div className="space-y-4 px-2 py-1">
            {groups.map(({ label, items }) => (
              <div key={label}>
                {/* Group label */}
                <p className="px-3 mb-1.5 text-[10px] font-bold font-sans uppercase tracking-wider text-muted-foreground/60">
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
                        className={`group relative rounded-xl border transition-all ${
                          isActive
                            ? "bg-accent/10 text-accent border-accent/20 font-bold"
                            : "bg-transparent text-muted-foreground border-transparent hover:text-foreground hover:bg-foreground/[0.04]"
                        }`}
                      >
                        {isEditing ? (
                          /* Rename input */
                          <div className="flex items-center gap-1.5 px-3 py-1.5">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEdit(chat.id);
                                if (e.key === "Escape") cancelEdit();
                              }}
                              aria-label="Rename session"
                              className="flex-1 min-w-0 bg-background border border-border focus:border-accent rounded-lg px-2 py-1 text-sm font-sans font-semibold outline-none transition-all"
                              autoFocus
                            />
                            <button
                              onClick={() => saveEdit(chat.id)}
                              className="shrink-0 p-1.5 hover:text-accent transition-colors"
                            >
                              <Check className="w-4 h-4 text-accent" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="shrink-0 p-1.5 hover:text-accent transition-colors"
                            >
                              <X className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </div>
                        ) : isConfirmingDelete ? (
                          /* Delete confirmation */
                          <div className="px-3 py-3 bg-destructive/[0.03] border border-destructive/20 rounded-xl m-1">
                            <p className="text-[10px] font-sans font-bold tracking-wide mb-2 text-destructive">
                              Delete this session?
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  onDeleteChat(chat.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="flex-1 py-1.5 text-[10px] font-sans font-bold rounded-lg bg-destructive text-white hover:bg-destructive/90 transition-colors"
                              >
                                Delete
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="flex-1 py-1.5 text-[10px] font-sans font-bold rounded-lg border border-border bg-card hover:bg-foreground/5 transition-colors text-foreground"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Normal row */
                          <div
                            onClick={() => onSelectChat(chat.id)}
                            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer relative"
                          >
                            <MessageSquare
                              className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-accent" : "text-foreground/35 group-hover:text-foreground/60 transition-colors"}`}
                            />

                            <span className="flex-1 min-w-0 text-sm font-sans font-semibold truncate leading-tight">
                              {chat.title}
                            </span>

                            {/* Prompt indicator */}
                            {hasPrompt && (
                              <span title="Has system prompt">
                                <FileText
                                  className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-accent/70" : "text-accent/50 group-hover:text-accent/80 transition-colors"}`}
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
                                className={`p-1 rounded-lg hover:bg-foreground/5 transition-colors focus-visible:outline-none focus-visible:text-accent ${
                                  isActive
                                    ? "text-accent/60 hover:text-accent"
                                    : "text-foreground/40 hover:text-foreground"
                                }`}
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>

                              {menuOpenId === chat.id && (
                                <div className="absolute right-0 top-full mt-1.5 z-50 bg-popover/95 backdrop-blur-md border border-border rounded-xl shadow-lg min-w-36 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                  <button
                                    onClick={() => {
                                      startEditing(chat);
                                      setMenuOpenId(null);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2 text-left text-xs font-sans font-semibold text-foreground hover:bg-foreground/5 transition-colors border-b border-border"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                                    Rename
                                  </button>
                                  <button
                                    onClick={() => {
                                      setConfirmDeleteId(chat.id);
                                      setMenuOpenId(null);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2 text-left text-xs font-sans font-semibold text-destructive hover:bg-destructive/10 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 shrink-0 text-destructive/70" />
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
      <aside className="w-64 border-r border-border bg-background hidden md:flex flex-col shrink-0 z-10">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-x-0 top-12 bottom-0 z-50 md:hidden animate-in fade-in duration-150">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-4/5 max-w-xs border-r border-border bg-background flex flex-col shadow-xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
