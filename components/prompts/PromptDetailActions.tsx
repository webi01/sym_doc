"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Copy, Check, Flag, MessageSquare, Edit, Trash2, X, AlertTriangle } from "lucide-react";
import type { Prompt } from "@/types/prompt";
import { toast } from "sonner";

interface PromptDetailActionsProps {
  prompt: Prompt;
  currentUserId: string | null;
}

export function PromptDetailActions({ prompt, currentUserId }: PromptDetailActionsProps) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(prompt.liked ?? false);
  const [likes, setLikes] = useState(prompt.likes);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isOwner = currentUserId && prompt.authorId === currentUserId;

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
    if (!currentUserId) return;
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikes((n) => wasLiked ? n - 1 : n + 1);
    try {
      const res = await fetch(`/api/prompts/${prompt.id}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setLikes(data.likes);
      } else {
        setLiked(wasLiked);
        setLikes((n) => wasLiked ? n + 1 : n - 1);
      }
    } catch {
      setLiked(wasLiked);
      setLikes((n) => wasLiked ? n + 1 : n - 1);
    }
  };

  const handleReportSubmit = async () => {
    try {
      const res = await fetch(`/api/prompts/${prompt.id}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reportReason }),
      });
      if (res.ok) {
        toast.success("Report submitted — thank you");
      } else {
        toast.error("Failed to submit report");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setReportOpen(false);
      setReportReason("");
    }
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/prompts/${prompt.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Prompt deleted");
      window.location.href = "/my-prompts";
    } else {
      toast.error("Failed to delete prompt");
      setConfirmDelete(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3">
        <Link href={`/chat?promptId=${prompt.id}`} className="w-full">
          <Button className="w-full rounded-xl border border-border bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-bold h-11 transition-all">
            <MessageSquare className="w-4 h-4 mr-2" />
            Refine in Studio
          </Button>
        </Link>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            onClick={handleCopy}
            className={`w-full rounded-xl border bg-transparent shadow-none font-sans font-bold h-11 transition-all ${
              copied ? "bg-primary text-primary-foreground border-border" : "border-border hover:bg-foreground/5 hover:text-foreground text-foreground"
            }`}
          >
            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? "Copied!" : "Copy"}
          </Button>

          {currentUserId ? (
            <Button
              variant="secondary"
              onClick={handleLike}
              className={`w-full rounded-xl border bg-transparent shadow-none font-sans font-bold h-11 transition-all ${
                liked
                  ? "border-accent/20 bg-accent/15 text-accent"
                  : "border-border hover:bg-foreground/5 hover:text-foreground text-foreground"
              }`}
            >
              <Heart className={`w-4 h-4 mr-2 transition-all ${liked ? "fill-current" : ""}`} />
              {liked ? "Liked" : "Like"}
            </Button>
          ) : (
            <Link href="/auth/login" className="w-full">
              <Button variant="secondary" className="w-full rounded-xl border border-border font-sans font-bold h-11 transition-all bg-transparent shadow-none hover:bg-foreground/5 hover:text-foreground text-foreground">
                <Heart className="w-4 h-4 mr-2" />
                Like
              </Button>
            </Link>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 mt-2 border-t border-border/50">
          {currentUserId && (
            <button
              onClick={() => setReportOpen(true)}
              className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
            >
              <Flag className="w-3 h-3" /> Report
            </button>
          )}

          {isOwner && (
            <div className="flex items-center gap-4 ml-auto">
              <Link href={`/chat?promptId=${prompt.id}`} className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors">
                <Edit className="w-3 h-3" /> Edit
              </Link>

              {confirmDelete ? (
                <div className="flex items-center gap-2 bg-destructive/10 px-2 py-1 rounded-md">
                  <span className="text-[10px] font-bold text-destructive">Sure?</span>
                  <button onClick={handleDelete} className="text-[10px] font-bold text-destructive hover:underline">Yes</button>
                  <button onClick={() => setConfirmDelete(false)} className="text-[10px] font-bold text-muted-foreground hover:underline">No</button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="text-[10px] font-sans font-bold uppercase tracking-wider text-destructive hover:text-red-600 flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-md flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-border bg-accent/10 text-accent flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="w-5 h-5" />
                <h3 className="font-bold font-sans tracking-tight text-lg">Report Prompt</h3>
              </div>
              <button
                onClick={() => setReportOpen(false)}
                className="p-1 rounded-lg border border-transparent hover:border-border hover:bg-foreground/5 hover:text-foreground text-foreground transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm font-sans font-medium text-muted-foreground leading-relaxed">
                Describe the issue. We review all reports and act on content that violates our guidelines.
              </p>
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full h-28 px-4 py-3 border border-border bg-background font-sans text-sm rounded-xl resize-none focus:outline-none focus:border-accent"
              />
            </div>
            <div className="p-4 border-t border-border flex justify-end gap-3 bg-card/50">
              <Button
                variant="outline"
                onClick={() => setReportOpen(false)}
                className="rounded-xl border border-border bg-card text-foreground font-sans font-bold text-sm h-12 px-6 hover:bg-foreground/5 hover:text-foreground transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReportSubmit}
                className="rounded-xl border border-border bg-primary text-primary-foreground font-sans font-bold text-sm h-12 px-6 hover:bg-primary/90 hover:text-primary-foreground transition-all"
              >
                Submit Report
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
