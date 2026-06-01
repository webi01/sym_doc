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
      <div className="flex flex-wrap gap-3 pt-6 border-t-2 border-foreground">
        <Link href={`/chat?promptId=${prompt.id}`}>
          <Button className="rounded-none border-2 border-foreground bg-accent text-black hover:bg-foreground hover:text-background font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all">
            <MessageSquare className="w-4 h-4 mr-2" />
            Refine in Chat
          </Button>
        </Link>

        <Button
          variant="outline"
          onClick={handleCopy}
          className={`rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all ${
            copied ? "bg-foreground text-background" : "bg-background hover:bg-foreground hover:text-background"
          }`}
        >
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? "Copied!" : "Copy Prompt"}
        </Button>

        {currentUserId ? (
          <Button
            variant="outline"
            onClick={handleLike}
            className={`rounded-none border-2 font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all ${
              liked
                ? "border-accent text-accent bg-accent/10 hover:bg-accent/20"
                : "border-foreground bg-background hover:bg-foreground hover:text-background"
            }`}
          >
            <Heart className={`w-4 h-4 mr-2 transition-all ${liked ? "fill-current" : ""}`} />
            {liked ? "Liked" : "Like"}{likes > 0 && ` (${likes})`}
          </Button>
        ) : (
          <Link href="/signin">
            <Button variant="outline" className="rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all bg-background hover:bg-foreground hover:text-background">
              <Heart className="w-4 h-4 mr-2" />
              Like (sign in)
            </Button>
          </Link>
        )}

        {currentUserId && (
          <Button
            variant="outline"
            onClick={() => setReportOpen(true)}
            className="rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all bg-background hover:bg-foreground hover:text-background"
          >
            <Flag className="w-4 h-4 mr-2" />
            Report
          </Button>
        )}

        {isOwner && (
          <>
            <Link href={`/chat?promptId=${prompt.id}`}>
              <Button variant="outline" className="rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all bg-background hover:bg-foreground hover:text-background">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </Link>

            {confirmDelete ? (
              <div className="flex items-center gap-2 border-2 border-destructive bg-destructive/10 px-4 h-12">
                <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
                <span className="text-xs font-mono font-black uppercase tracking-widest text-destructive">Sure?</span>
                <Button
                  size="sm"
                  onClick={handleDelete}
                  className="rounded-none border-2 border-destructive bg-destructive text-white hover:bg-red-700 font-sans font-black uppercase tracking-widest h-8 px-3 ml-1"
                >
                  Yes, Delete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background font-sans font-black uppercase tracking-widest h-8 px-3"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => setConfirmDelete(true)}
                className="rounded-none border-2 border-destructive/50 text-destructive font-sans font-black uppercase tracking-widest h-12 px-6 brutal-shadow-hover transition-all hover:bg-destructive hover:text-white hover:border-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </>
        )}
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-md brutal-shadow animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b-4 border-foreground bg-accent text-black flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="w-5 h-5" />
                <h3 className="font-black font-sans uppercase tracking-tighter text-xl">Report Prompt</h3>
              </div>
              <button onClick={() => setReportOpen(false)} className="border-2 border-transparent hover:border-black p-0.5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm font-mono font-bold text-foreground/70 uppercase tracking-widest leading-relaxed">
                Describe the issue. We review all reports and act on content that violates our guidelines.
              </p>
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="DESCRIBE THE ISSUE..."
                className="w-full h-28 px-4 py-3 border-2 border-foreground bg-background font-mono font-bold text-sm rounded-none resize-none focus:outline-none focus:border-accent brutal-shadow-sm uppercase tracking-wide"
              />
            </div>
            <div className="p-4 border-t-4 border-foreground flex justify-end gap-3 bg-background">
              <Button
                variant="outline"
                onClick={() => setReportOpen(false)}
                className="rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReportSubmit}
                className="rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-12 px-6 bg-foreground text-background hover:bg-accent hover:text-black brutal-shadow-hover transition-all"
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
