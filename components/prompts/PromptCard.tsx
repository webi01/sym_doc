"use client";

import Link from "next/link";
import { Prompt } from "@/types/prompt";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Copy, MoreVertical, Edit, Trash2, MessageSquare } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/types/prompt";

interface PromptCardProps {
  prompt: Prompt;
  showActions?: boolean;
  onEdit?: (prompt: Prompt) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (prompt: Prompt) => void;
  onTogglePublic?: (prompt: Prompt) => void;
}

export function PromptCard({ prompt, showActions, onEdit, onDelete, onDuplicate, onTogglePublic }: PromptCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(prompt.likes);

  const categoryLabel = CATEGORIES.find((c) => c.value === prompt.category)?.label || prompt.category;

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
    if (!liked) {
      setLiked(true);
      setLikes((prev) => prev + 1);
      try {
        await fetch(`/api/prompts/${prompt.id}/like`, { method: "POST" });
      } catch (e) {
        // Ignore
      }
    }
  };

  return (
    <Card className="bg-card border-border p-4 rounded-none hover:border-accent/50 transition-colors group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0 flex-1">
          <Link href={`/prompt/${prompt.id}`}>
            <h3 className="font-bold font-mono text-sm truncate hover:text-accent transition-colors">
              {prompt.title}
            </h3>
          </Link>
          <div className="flex items-center gap-2 mt-1">
            {prompt.isOfficial && (
              <Badge variant="outline" className="text-[10px] font-mono border-accent text-accent">
                Official
            </Badge>
            )}
            <Badge variant="outline" className="text-[10px] font-mono">
              {categoryLabel}
            </Badge>
          </div>
        </div>

        {showActions && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 hover:bg-accent/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 z-10 bg-card border border-border rounded-none shadow-lg py-1 min-w-[140px]">
                <Link
                  href={`/chat?promptId=${prompt.id}`}
                  className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-accent/10 flex items-center gap-2"
                >
                  <MessageSquare className="w-3 h-3" />
                  Open in Chat
                </Link>
                {onEdit && (
                  <button
                    onClick={() => {
                      onEdit(prompt);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-accent/10 flex items-center gap-2"
                  >
                    <Edit className="w-3 h-3" />
                    Edit
                  </button>
                )}
                {onDuplicate && (
                  <button
                    onClick={() => {
                      onDuplicate(prompt);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-accent/10 flex items-center gap-2"
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate
                  </button>
                )}
                {onTogglePublic && (
                  <button
                    onClick={() => {
                      onTogglePublic(prompt);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-accent/10 flex items-center gap-2"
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
                    className="w-full px-3 py-1.5 text-left text-xs font-mono hover:bg-destructive/10 text-destructive flex items-center gap-2"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground font-mono line-clamp-2 mb-3">
        {prompt.description || "No description"}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 text-xs font-mono transition-colors ${
              liked ? "text-destructive" : "text-muted-foreground hover:text-destructive"
            }`}
          >
            <Heart className={`w-3 h-3 ${liked ? "fill-current" : ""}`} />
            {likes}
          </button>
          <span className="flex items-center gap-1 text-xs font-mono text-muted-foreground">
            <Copy className="w-3 h-3" />
            {prompt.copyCount}
          </span>
        </div>
        
        <Button
          onClick={handleCopy}
          size="sm"
          variant="ghost"
          className="font-mono text-xs rounded-none h-7"
        >
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>

      <p className="text-[10px] text-muted-foreground font-mono mt-2">
        by {prompt.authorName} · {new Date(prompt.createdAt).toLocaleDateString()}
      </p>
    </Card>
  );
}
