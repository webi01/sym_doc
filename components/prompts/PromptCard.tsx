"use client";

/* eslint-disable @next/next/no-img-element -- User screenshots are stored as data URLs and should render directly. */
import Link from "next/link";
import { CATEGORIES, Prompt } from "@/types/prompt";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Copy,
  Check,
  MoreVertical,
  Edit,
  Trash2,
  MessageSquare,
  Globe,
  Lock,
  Image as ImageIcon,
} from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface PromptCardProps {
  prompt: Prompt;
  showActions?: boolean;
  onEdit?: (prompt: Prompt) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (prompt: Prompt) => void;
  onTogglePublic?: (prompt: Prompt) => void;
}

export function PromptCard({
  prompt,
  showActions,
  onEdit,
  onDelete,
  onDuplicate,
  onTogglePublic,
}: PromptCardProps) {
  const { data: session } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(prompt.liked ?? false);
  const [likes, setLikes] = useState(prompt.likes);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const categoryLabel =
    CATEGORIES.find((category) => category.value === prompt.category)?.label ||
    prompt.category;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    toast.success("Prompt copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
    } catch {
      // ignore
    }
  };

  const handleLike = async () => {
    if (!session?.user) {
      toast("Sign in to like prompts", {
        description: "Create a free account to save your favorites.",
      });
      return;
    }
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikes((prev) => (wasLiked ? prev - 1 : prev + 1));
    try {
      const response = await fetch(`/api/prompts/${prompt.id}/like`, {
        method: "POST",
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setLikes(data.likes);
      } else {
        setLiked(wasLiked);
        setLikes((prev) => (wasLiked ? prev + 1 : prev - 1));
      }
    } catch {
      setLiked(wasLiked);
      setLikes((prev) => (wasLiked ? prev + 1 : prev - 1));
    }
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setMenuOpen(false);
      return;
    }
    onDelete?.(prompt.id);
    setConfirmDelete(false);
  };

  return (
    <Card className="bg-card border border-border p-0 rounded-2xl hover:bg-foreground/5 transition-all duration-200 group flex flex-col brutal-shadow-hover relative overflow-hidden">
      {/* Inline delete confirmation overlay */}
      {confirmDelete && (
        <div className="absolute inset-0 z-20 bg-destructive/95 rounded-2xl flex flex-col items-center justify-center gap-4 p-6">
          <p className="text-white font-sans font-bold tracking-tight text-center text-lg leading-tight">
            Delete
            <br />“{prompt.title}”?
          </p>
          <p className="text-white/70 font-sans text-xs text-center">
            This cannot be undone.
          </p>
          <div className="flex gap-3 w-full">
            <Button
              onClick={() => setConfirmDelete(false)}
              variant="outline"
              className="flex-1 rounded-xl border border-white/35 bg-transparent text-white hover:bg-white/10 font-sans font-bold h-11 px-5"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                onDelete?.(prompt.id);
                setConfirmDelete(false);
              }}
              className="flex-1 rounded-xl border border-transparent bg-white text-destructive hover:bg-white/90 font-sans font-bold h-11 px-5"
            >
              Delete
            </Button>
          </div>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col border-b border-border">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <Link href={`/prompt/${prompt.id}`}>
              <h3 className="font-sans font-bold text-lg tracking-tight line-clamp-2 hover:text-accent transition-colors leading-tight">
                {prompt.title}
              </h3>
            </Link>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {prompt.isOfficial && (
                <Badge
                  variant="outline"
                  className="text-[10px] font-sans font-bold border border-transparent bg-primary text-primary-foreground rounded-full px-2.5 py-0.5"
                >
                  OFFICIAL
                </Badge>
              )}
              <Badge
                variant="outline"
                className="text-[10px] font-sans font-bold rounded-full px-2.5 py-0.5 border border-border bg-card/40 text-foreground"
              >
                {categoryLabel}
              </Badge>
              {showActions && (
                <Badge
                  variant="outline"
                  className={`text-[10px] font-sans font-bold rounded-full px-2.5 py-0.5 border ${prompt.isPublic ? "border-accent/30 bg-accent/15 text-accent" : "border-border text-muted-foreground bg-card/40"}`}
                >
                  {prompt.isPublic ? (
                    <>
                      <Globe className="w-2.5 h-2.5 inline mr-1" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="w-2.5 h-2.5 inline mr-1" />
                      Draft
                    </>
                  )}
                </Badge>
              )}
            </div>
          </div>

          {showActions && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-xl border border-transparent hover:border-border hover:bg-foreground/5 transition-colors text-foreground"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-5"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-11 z-10 bg-card border border-border rounded-xl brutal-shadow py-0 min-w-40 overflow-hidden flex flex-col divide-y divide-border">
                    <Link
                      href={`/chat?promptId=${prompt.id}`}
                      className="w-full px-4 py-3 text-left text-xs font-sans font-semibold hover:bg-foreground/5 flex items-center gap-3 transition-colors text-foreground"
                      onClick={() => setMenuOpen(false)}
                    >
                      <MessageSquare className="w-4 h-4 text-accent" />
                      Open in Chat
                    </Link>
                    {onEdit && (
                      <button
                        onClick={() => {
                          onEdit(prompt);
                          setMenuOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left text-xs font-sans font-semibold hover:bg-foreground/5 flex items-center gap-3 transition-colors text-foreground"
                      >
                        <Edit className="w-4 h-4 text-accent" />
                        Edit
                      </button>
                    )}
                    {onDuplicate && (
                      <button
                        onClick={() => {
                          onDuplicate(prompt);
                          setMenuOpen(false);
                          toast.success("Prompt duplicated");
                        }}
                        className="w-full px-4 py-3 text-left text-xs font-sans font-semibold hover:bg-foreground/5 flex items-center gap-3 transition-colors text-foreground"
                      >
                        <Copy className="w-4 h-4 text-accent" />
                        Duplicate
                      </button>
                    )}
                    {onTogglePublic && (
                      <button
                        onClick={() => {
                          onTogglePublic(prompt);
                          setMenuOpen(false);
                          toast.success(
                            prompt.isPublic
                              ? "Set to draft"
                              : "Published to registry",
                          );
                        }}
                        className="w-full px-4 py-3 text-left text-xs font-sans font-semibold hover:bg-foreground/5 flex items-center gap-3 transition-colors text-foreground"
                      >
                        {prompt.isPublic ? (
                          <>
                            <Lock className="w-4 h-4 text-accent" />
                            Make Private
                          </>
                        ) : (
                          <>
                            <Globe className="w-4 h-4 text-accent" />
                            Publish
                          </>
                        )}
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={handleDelete}
                        className="w-full px-4 py-3 text-left text-xs font-sans font-semibold bg-destructive/10 text-destructive hover:bg-destructive hover:text-white flex items-center gap-3 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground font-sans line-clamp-3 mb-4 flex-1 leading-relaxed">
          {prompt.description || "No description provided."}
        </p>

        {prompt.resultImageUrl && (
          <Link
            href={`/prompt/${prompt.id}`}
            className="block border border-border bg-foreground/5 overflow-hidden group/image rounded-xl"
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-card text-[10px] font-sans font-bold text-foreground/60">
              <span className="flex items-center gap-2">
                <ImageIcon className="w-3 h-3 text-accent" />
                Result snapshot
              </span>
              <span className="text-accent group-hover/image:text-foreground transition-colors">
                View
              </span>
            </div>
            <img
              src={prompt.resultImageUrl}
              alt={prompt.resultImageAlt || `${prompt.title} result screenshot`}
              className="w-full h-32 object-cover transition-transform duration-200 group-hover/image:scale-105"
              loading="lazy"
            />
          </Link>
        )}
      </div>

      <div className="bg-card/45 border-t border-border p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 text-sm font-sans font-semibold transition-all duration-150 ${
                liked
                  ? "text-accent scale-110"
                  : "hover:text-accent hover:scale-105"
              }`}
              title={liked ? "Unlike" : "Like"}
            >
              <Heart
                className={`w-4 h-4 transition-all ${liked ? "fill-current" : ""}`}
              />
              {likes}
            </button>
            <span className="flex items-center gap-2 text-sm font-sans font-semibold opacity-70">
              <Copy className="w-4 h-4 text-muted-foreground" />
              {prompt.copyCount}
            </span>
          </div>

          <Button
            onClick={handleCopy}
            size="sm"
            variant="outline"
            className={`rounded-xl border border-border font-sans font-bold text-xs h-8 px-4 transition-all brutal-shadow-sm-hover ${
              copied
                ? "bg-accent text-accent-foreground border-accent"
                : "bg-card hover:bg-foreground/5"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 mr-1.5" />
                Copied
              </>
            ) : (
              "Copy"
            )}
          </Button>
        </div>

        <div className="flex items-center justify-between text-[10px] font-sans font-medium opacity-50">
          <p className="truncate">
            {prompt.authorName}
          </p>
          <p>
            {new Date(prompt.createdAt)
              .toLocaleDateString(undefined, {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
              })
              .replace(/\//g, "-")}
          </p>
        </div>
      </div>
    </Card>
  );
}
