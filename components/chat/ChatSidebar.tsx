"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Chat } from "@/types/chat";
import { Prompt, ArtifactType } from "@/types/prompt";
import { Team } from "@/types/team";
import { Button } from "@/components/ui/button";
import { TeamDashboardModal } from "@/components/teams/TeamDashboardModal";
import { ProfileMenu } from "@/components/profilemenu";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { openSettingsModal } from "@/components/SettingsModal";
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  MoreVertical,
  Settings,
  Shield,
  Wand2,
  FolderDot,
  Users,
  Search,
  LogIn,
  ChevronsUpDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface ChatSidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: (firstMessage?: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  isLoading: boolean;
  isGuest?: boolean;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
  
  // Workspace specific additions
  teamId?: string | null;
  workspaces?: Team[];
  activeAssets?: Prompt[];
  activeAssetsLoading?: boolean;
  onSelectAsset?: (id: string) => void;
  onNewAsset?: (type: ArtifactType) => void;
  onTeamUpdated?: () => void;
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
  
  teamId = null,
  workspaces = [],
  activeAssets = [],
  activeAssetsLoading = false,
  onSelectAsset,
  onNewAsset,
  onTeamUpdated,
}: ChatSidebarProps) {
  const router = useRouter();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  
  // Team Modal state
  const [showTeamModal, setShowTeamModal] = useState(false);
  const { data: session, isPending: authPending } = authClient.useSession();

  // Asset grouping
  const systemMessages = activeAssets.filter((a) => a.type === "system-message" || !a.type);
  const taskTemplates = activeAssets.filter((a) => a.type === "task-template");
  const aiSkills = activeAssets.filter((a) => a.type === "ai-skill");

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

  const handleWorkspaceChange = (id: string) => {
    // Left intentionally empty as logic moved to ChatPanel
  };

  const sidebarContent = (
    <div className="flex flex-col h-full overflow-hidden">
      
      {/* Top Header: Brand & Theme */}
      <div className="p-3 border-b border-border bg-card/10 shrink-0 flex items-center justify-between select-none">
        <Link href="/">
          <div className="font-sans font-bold text-base tracking-tight text-foreground hover:text-accent transition-colors flex items-center gap-1.5 px-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-accent to-accent/60 flex items-center justify-center text-accent-foreground font-black text-[10px]">
              S
            </div>
            SYMDOC
          </div>
        </Link>
      </div>


      {/* Main assets / chats list scroll container */}
      <div className="flex-1 overflow-y-auto py-3 min-h-0 space-y-4 px-1.5">
        
        {/* Core Assets section */}
        {!isGuest && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-sans font-black tracking-wider text-muted-foreground/75 uppercase select-none">
                Core Assets
              </span>
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => onNewAsset?.("system-message")}
                  variant="outline"
                  size="sm"
                  title="New System Message"
                  className="h-5 px-1.5 text-[9px] font-sans font-bold border-border rounded hover:bg-accent/10 hover:text-accent select-none shrink-0"
                >
                  + System
                </Button>
                <Button
                  onClick={() => onNewAsset?.("task-template")}
                  variant="outline"
                  size="sm"
                  title="New Task Template"
                  className="h-5 px-1.5 text-[9px] font-sans font-bold border-border rounded hover:bg-accent/10 hover:text-accent select-none shrink-0"
                >
                  + Task
                </Button>
                <Button
                  onClick={() => onNewAsset?.("ai-skill")}
                  variant="outline"
                  size="sm"
                  title="New AI Skill"
                  className="h-5 px-1.5 text-[9px] font-sans font-bold border-border rounded hover:bg-accent/10 hover:text-accent select-none shrink-0"
                >
                  + Skill
                </Button>
              </div>
            </div>

            {activeAssetsLoading ? (
              <div className="text-center py-4 text-[10px] font-mono text-muted-foreground">
                Loading assets...
              </div>
            ) : activeAssets.length === 0 ? (
              <div className="text-center py-4 px-2 border border-dashed border-border rounded-xl mx-1 select-none">
                <FolderDot className="w-5 h-5 mx-auto mb-1.5 text-foreground/20" />
                <p className="text-[10px] font-sans font-bold text-muted-foreground">
                  Empty Registry
                </p>
                <p className="text-[9px] text-muted-foreground/60 leading-normal mt-0.5">
                  Save a protocol in the Studio to add it here.
                </p>
              </div>
            ) : (
              <div className="space-y-3 px-0">
                {/* System Messages list */}
                {systemMessages.length > 0 && (
                  <div>
                    <p className="text-[9px] font-sans font-bold text-muted-foreground/60 uppercase tracking-wider mb-1 px-2">
                      System Personas
                    </p>
                    <div className="space-y-0.5">
                      {systemMessages.map((asset) => (
                        <button
                          key={asset.id}
                          onClick={() => onSelectAsset?.(asset.id)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-sans font-semibold text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground text-left transition-colors truncate"
                        >
                          <Shield className="w-3 h-3 text-accent shrink-0" />
                          <span className="truncate">{asset.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Task Templates list */}
                {taskTemplates.length > 0 && (
                  <div>
                    <p className="text-[9px] font-sans font-bold text-muted-foreground/60 uppercase tracking-wider mb-1 px-2">
                      Task Templates
                    </p>
                    <div className="space-y-0.5">
                      {taskTemplates.map((asset) => (
                        <button
                          key={asset.id}
                          onClick={() => onSelectAsset?.(asset.id)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-sans font-semibold text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground text-left transition-colors truncate"
                        >
                          <FileText className="w-3 h-3 text-accent shrink-0" />
                          <span className="truncate">{asset.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Skills list */}
                {aiSkills.length > 0 && (
                  <div>
                    <p className="text-[9px] font-sans font-bold text-muted-foreground/60 uppercase tracking-wider mb-1 px-2">
                      AI Skills
                    </p>
                    <div className="space-y-0.5">
                      {aiSkills.map((asset) => (
                        <button
                          key={asset.id}
                          onClick={() => onSelectAsset?.(asset.id)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-sans font-semibold text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground text-left transition-colors truncate"
                        >
                          <Wand2 className="w-3 h-3 text-accent shrink-0" />
                          <span className="truncate">{asset.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Evaluation sessions (chats) list */}
        <div className="space-y-1 border-t border-border/60 pt-3">
          <div className="flex items-center justify-between px-2 select-none mb-2">
            <span className="text-[10px] font-sans font-black tracking-wider text-muted-foreground/75 uppercase">
              Recent Chats
            </span>
            {!isGuest && (
              <Button
                onClick={() => onNewChat()}
                variant="outline"
                size="sm"
                title="Create New Conversation"
                className="h-5 px-1.5 text-[9px] font-sans font-bold border-border rounded hover:bg-accent/10 hover:text-accent"
              >
                + Chat
              </Button>
            )}
          </div>

          <div>
            {isLoading ? (
              <div className="px-4 py-4 text-center text-foreground/50 font-mono text-[10px] select-none">
                <span className="inline-block animate-spin mr-1">⚙</span> Loading...
              </div>
            ) : isGuest ? (
              <div className="p-4 text-center border border-dashed border-border rounded-xl bg-card/20 select-none mx-1">
                <MessageSquare className="w-5 h-5 mx-auto mb-1.5 text-foreground/20" />
                <p className="text-[10px] font-sans font-semibold text-muted-foreground leading-relaxed">
                  Sign in to save and revisit your sessions
                </p>
              </div>
            ) : chats.length === 0 ? (
              <div className="p-4 text-center border border-dashed border-border rounded-xl bg-card/20 select-none mx-1">
                <Plus className="w-5 h-5 mx-auto mb-1.5 text-foreground/20" />
                <p className="text-[10px] font-sans font-semibold text-muted-foreground leading-relaxed">
                  No chat history yet — start one below to begin testing
                </p>
              </div>
            ) : (
              <div className="space-y-4 px-0">
                {groups.map(({ label, items }) => (
                  <div key={label} className="space-y-1">
                    <p className="px-2 text-[9px] font-sans font-bold uppercase tracking-wider text-muted-foreground/60 select-none">
                      {label}
                    </p>

                    <div className="space-y-0.5">
                      {items.map((chat) => {
                        const isActive = currentChatId === chat.id;
                        const isEditing = editingId === chat.id;
                        const isConfirmingDelete = confirmDeleteId === chat.id;
                        const hasPrompt = !!chat.systemPromptSnapshot;

                        return (
                          <div
                            key={chat.id}
                            className={`group relative rounded-lg border transition-all ${
                              isActive
                                ? "bg-accent/10 text-accent border-accent/20 font-bold"
                                : "bg-transparent text-muted-foreground border-transparent hover:text-foreground hover:bg-foreground/[0.04]"
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex items-center gap-1.5 px-2 py-1">
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") saveEdit(chat.id);
                                    if (e.key === "Escape") cancelEdit();
                                  }}
                                  aria-label="Rename session"
                                  className="flex-1 min-w-0 bg-background border border-border focus:border-accent rounded-lg px-2 py-0.5 text-xs font-sans font-semibold outline-none"
                                  autoFocus
                                />
                                <button
                                  onClick={() => saveEdit(chat.id)}
                                  className="shrink-0 p-1 hover:text-accent transition-colors"
                                >
                                  <Check className="w-3.5 h-3.5 text-accent" />
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="shrink-0 p-1 hover:text-accent transition-colors"
                                >
                                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              </div>
                            ) : isConfirmingDelete ? (
                              <div className="px-2.5 py-2.5 bg-destructive/[0.03] border border-destructive/20 rounded-xl m-1">
                                <p className="text-[9px] font-sans font-bold tracking-wide mb-2 text-destructive">
                                  Delete this session?
                                </p>
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => {
                                      onDeleteChat(chat.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="flex-1 py-1 text-[9px] font-sans font-bold rounded-lg bg-destructive text-white hover:bg-destructive/90 transition-colors"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="flex-1 py-1 text-[9px] font-sans font-bold rounded-lg border border-border bg-card hover:bg-foreground/5 transition-colors text-foreground"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div
                                onClick={() => onSelectChat(chat.id)}
                                className="flex items-center gap-2 px-2 py-1 cursor-pointer relative"
                              >
                                <MessageSquare
                                  className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-accent" : "text-foreground/35 group-hover:text-foreground/60 transition-colors"}`}
                                />

                                <span className="flex-1 min-w-0 text-xs font-sans font-semibold truncate leading-tight">
                                  {chat.title}
                                </span>

                                {hasPrompt && (
                                  <span title="Has system prompt">
                                    <FileText
                                      className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-accent/70" : "text-accent/50 group-hover:text-accent/80 transition-colors"}`}
                                    />
                                  </span>
                                )}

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
                                    className={`p-0.5 rounded-lg hover:bg-foreground/5 transition-colors focus-visible:outline-none ${
                                      isActive
                                        ? "text-accent/60 hover:text-accent"
                                        : "text-foreground/40 hover:text-foreground"
                                    }`}
                                  >
                                    <MoreVertical className="w-3.5 h-3.5" />
                                  </button>

                                  {menuOpenId === chat.id && (
                                    <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-lg min-w-32 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                      <button
                                        onClick={() => {
                                          startEditing(chat);
                                          setMenuOpenId(null);
                                        }}
                                        className="flex items-center gap-2 px-2.5 py-1.5 text-left text-[11px] font-sans font-bold text-foreground hover:bg-foreground/5 transition-colors border-b border-border"
                                      >
                                        <Edit2 className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                                        Rename
                                      </button>
                                      <button
                                        onClick={() => {
                                          setConfirmDeleteId(chat.id);
                                          setMenuOpenId(null);
                                        }}
                                        className="flex items-center gap-2 px-2.5 py-1.5 text-left text-[11px] font-sans font-bold text-destructive hover:bg-destructive/10 transition-colors"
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
      </div>

      {/* Guest Signin call-out at the very bottom */}
      {isGuest && (
        <div className="p-4 border-t border-border bg-card/40 shrink-0 text-center select-none">
          <Button
            onClick={() => router.push("/auth/register")}
            className="w-full bg-primary text-primary-foreground font-sans font-bold text-xs h-9 rounded-xl border border-accent/10 transition-all"
          >
            Deploy Workspaces Node
          </Button>
        </div>
      )}

      {/* Sidebar Footer Context & Profile */}
      <div className="p-3 border-t border-border bg-card/15 shrink-0 flex items-center justify-between text-[10px] font-sans font-medium select-none">
        {authPending ? (
          <div className="flex gap-2 items-center w-full">
            <div className="h-7 w-7 bg-foreground/10 animate-pulse rounded-full" />
            <div className="h-3 w-20 bg-foreground/10 animate-pulse rounded" />
          </div>
        ) : session?.user ? (
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <ProfileMenu 
                name={session.user.name ?? session.user.email ?? "Account"} 
                image={session.user.image} 
                role={session.user.role}
              />
              <span className="truncate max-w-[100px] text-muted-foreground font-semibold">
                {session.user.name ?? session.user.email}
              </span>
            </div>
            <button onClick={openSettingsModal}>
              <div className="h-6 w-6 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer">
                <Settings className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 w-full">
            <Link href="/auth/login">
              <Button
                variant="outline"
                className="w-full rounded-lg border border-border bg-transparent text-xs font-sans font-semibold h-8 transition-colors hover:bg-foreground/5 hover:text-foreground"
              >
                <LogIn className="w-3.5 h-3.5 mr-2" />
                Log In
              </Button>
            </Link>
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
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-150">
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
