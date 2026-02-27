"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Copy, Check, Flag, MessageSquare, Edit, Trash2 } from "lucide-react";
import type { Prompt } from "@/types/prompt";

interface PromptDetailActionsProps {
  prompt: Prompt;
  currentUserId: string | null;
}

export function PromptDetailActions({ prompt, currentUserId }: PromptDetailActionsProps) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(prompt.likes);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const isOwner = currentUserId && prompt.authorId === currentUserId;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
    } catch {
      // ignore
    }
  };

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikes((n) => n + 1);
    try {
      await fetch(`/api/prompts/${prompt.id}/like`, { method: "POST" });
    } catch {
      setLiked(false);
      setLikes((n) => n - 1);
    }
  };

  const handleReportSubmit = () => {
    setReportOpen(false);
    setReportReason("");
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Link href={`/chat?promptId=${prompt.id}`}>
          <Button className="bg-accent text-accent-foreground font-mono rounded-none">
            <MessageSquare className="w-4 h-4 mr-2" />
            Refine in Chat
          </Button>
        </Link>

        <Button
          variant="outline"
          className="font-mono rounded-none"
          onClick={handleCopy}
        >
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? "Copied!" : "Copy Prompt"}
        </Button>

        {currentUserId ? (
          <Button
            variant="outline"
            className="font-mono rounded-none"
            onClick={handleLike}
            disabled={liked}
          >
            <Heart className="w-4 h-4 mr-2" />
            Like {likes > 0 && `(${likes})`}
          </Button>
        ) : (
          <Link href="/signin">
            <Button variant="outline" className="font-mono rounded-none">
              <Heart className="w-4 h-4 mr-2" />
              Like (sign in)
            </Button>
          </Link>
        )}

        {currentUserId ? (
          <Button
            variant="outline"
            className="font-mono rounded-none"
            onClick={() => setReportOpen(true)}
          >
            <Flag className="w-4 h-4 mr-2" />
            Report
          </Button>
        ) : null}

        {isOwner && (
          <>
            <Link href={`/chat?promptId=${prompt.id}`}>
              <Button variant="outline" className="font-mono rounded-none">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              className="font-mono rounded-none text-destructive border-destructive/50 hover:bg-destructive/10"
              onClick={async () => {
                if (!confirm("Delete this prompt?")) return;
                const res = await fetch(`/api/prompts/${prompt.id}`, { method: "DELETE" });
                if (res.ok) window.location.href = "/my-prompts";
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </>
        )}
      </div>

      {reportOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-none w-full max-w-md p-6">
            <h3 className="font-bold font-mono mb-2">Report this prompt</h3>
            <p className="text-sm text-muted-foreground font-mono mb-4">
              Describe the issue (optional). We review reports and may remove content that violates our guidelines.
            </p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Reason..."
              className="w-full h-24 px-3 py-2 border border-border bg-background font-mono text-sm rounded-none resize-none"
            />
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="outline" onClick={() => setReportOpen(false)} className="font-mono rounded-none">
                Cancel
              </Button>
              <Button onClick={handleReportSubmit} className="font-mono rounded-none">
                Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
