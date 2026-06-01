"use client";

import Link from "next/link";
import { Prompt } from "@/types/prompt";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Copy, MoreVertical, Edit, Trash2, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";
import { CATEGORIES } from "@/types/prompt";
import { authClient } from "@/lib/auth-client";

interface PromptCardProps {
  prompt: Prompt;
  showActions?: boolean;
  onEdit?: (prompt: Prompt) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (prompt: Prompt) => void;
  onTogglePublic?: (prompt: Prompt) => void;
}

export function PromptCard({ prompt, showActions, onEdit, onDelete, onDuplicate, onTogglePublic }: PromptCardProps) {
  const { data: session } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(prompt.liked ?? false);
  const [likes, setLikes] = useState(prompt.likes);

  // Sync state if prompt prop changes externally
  if (prompt.likes !== likes && !liked) {
    // We only sync likes if we haven't modified it locally
    // to avoid weird UX jumps
  }

  const categoryLabel = prompt.category;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
    } catch (e) {
      // Ignore
    }
  };

  const handleLike = async () => {
    if (!session?.user) {
      alert("Please sign in to like prompts");
      return;
    }

    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikes((prev) => wasLiked ? prev - 1 : prev + 1);

    try {
      const response = await fetch(`/api/prompts/${prompt.id}/like`, { method: "POST" });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setLikes(data.likes);
      } else {
        // revert
        setLiked(wasLiked);
        setLikes((prev) => wasLiked ? prev + 1 : prev - 1);
      }
    } catch (e) {
      // revert
      setLiked(wasLiked);
      setLikes((prev) => wasLiked ? prev + 1 : prev - 1);
    }
  };

  return (
    <Card className="bg-background border-2 border-foreground p-0 rounded-none hover:bg-foreground/5 transition-colors duration-200 group flex flex-col brutal-shadow-hover">
      <div className="p-5 flex-1 flex flex-col border-b-2 border-foreground">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <Link href={`/prompt/${prompt.id}`}>
              <h3 className="font-sans font-black text-xl uppercase tracking-tight truncate hover:text-accent transition-colors">
                {prompt.title}
              </h3>
            </Link>
            <div className="flex items-center gap-2 mt-2">
              {prompt.isOfficial && (
                <Badge variant="outline" className="text-[10px] font-mono font-bold uppercase tracking-wider border-2 border-foreground text-background bg-foreground rounded-none px-2 py-0.5">
                  OFFICIAL
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px] font-mono font-bold uppercase tracking-wider rounded-none px-2 py-0.5 border-2 border-foreground bg-background text-foreground">
                {categoryLabel}
              </Badge>
            </div>
          </div>

          {showActions && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 border-2 border-transparent hover:border-foreground hover:bg-foreground hover:text-background transition-colors text-foreground"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-10 z-10 bg-background border-2 border-foreground rounded-none brutal-shadow py-0 min-w-[160px] overflow-hidden flex flex-col divide-y-2 divide-foreground">
                  <Link
                    href={`/chat?promptId=${prompt.id}`}
                    className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide hover:bg-accent hover:text-black flex items-center gap-3 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Open in Chat
                  </Link>
                  {onEdit && (
                    <button
                       onClick={() => {
                        onEdit(prompt);
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide hover:bg-accent hover:text-black flex items-center gap-3 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                  )}
                  {onDuplicate && (
                    <button
                      onClick={() => {
                        onDuplicate(prompt);
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide hover:bg-accent hover:text-black flex items-center gap-3 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                  )}
                  {onTogglePublic && (
                    <button
                      onClick={() => {
                        onTogglePublic(prompt);
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide hover:bg-accent hover:text-black flex items-center gap-3 transition-colors"
                    >
                      {prompt.isPublic ? "Make Private" : "Publish"}
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        onDelete(prompt.id);
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-xs font-mono font-bold uppercase tracking-wide bg-destructive text-destructive-foreground hover:bg-red-700 flex items-center gap-3 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-sm text-foreground/80 font-mono line-clamp-3 mb-4 flex-1">
          {prompt.description || "No description provided."}
        </p>
      </div>

      <div className="bg-foreground text-background p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 text-sm font-mono font-bold transition-colors ${
                liked ? "text-accent" : "hover:text-accent"
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
              {likes}
            </button>
            <span className="flex items-center gap-2 text-sm font-mono font-bold">
              <Copy className="w-4 h-4" />
              {prompt.copyCount}
            </span>
          </div>
          
          <Button
            onClick={handleCopy}
            size="sm"
            variant="outline"
            className={`rounded-none border-2 border-background bg-background text-foreground hover:bg-accent hover:text-black hover:border-accent font-sans font-bold uppercase tracking-wider text-xs h-8 px-4 transition-colors ${
              copied ? "bg-accent text-black border-accent" : ""
            }`}
          >
            {copied ? "COPIED" : "COPY"}
          </Button>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono opacity-60">
          <p>AUTHOR: {prompt.authorName}</p>
          <p>{new Date(prompt.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-')}</p>
        </div>
      </div>
    </Card>
  );
}