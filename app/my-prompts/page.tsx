"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Prompt, PromptCategory } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Plus, MessageSquare } from "lucide-react";
import { CATEGORIES } from "@/types/prompt";

export default function MyPromptsPage() {
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "drafts" | "published">("all");
  const [stats, setStats] = useState({ total: 0, totalLikes: 0, totalCopies: 0 });

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("tab", "my");
      params.set("limit", "100");
      if (search) params.set("search", search);

      const response = await fetch(`/api/prompts?${params}`);
      if (response.ok) {
        const data = await response.json();
        let filtered = data.prompts || [];
        if (filter === "drafts") {
          filtered = filtered.filter((p: Prompt) => !p.isPublic);
        } else if (filter === "published") {
          filtered = filtered.filter((p: Prompt) => p.isPublic);
        }
        setPrompts(filtered);
        setStats({
          total: filtered.length,
          totalLikes: filtered.reduce((sum: number, p: Prompt) => sum + p.likes, 0),
          totalCopies: filtered.reduce((sum: number, p: Prompt) => sum + p.copyCount, 0),
        });
      }
    } catch (error) {
      console.error("Failed to load prompts:", error);
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  const handleEdit = async (prompt: Prompt) => {
    // For now, redirect to chat
    router.push(`/chat?promptId=${prompt.id}`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this prompt?")) return;
    
    try {
      const response = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (response.ok) {
        loadPrompts();
      }
    } catch (error) {
      console.error("Failed to delete prompt:", error);
    }
  };

  const handleDuplicate = async (prompt: Prompt) => {
    try {
      const response = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${prompt.title} (Copy)`,
          content: prompt.content,
          description: prompt.description,
          category: prompt.category,
          isPublic: false,
        }),
      });
      if (response.ok) {
        loadPrompts();
      }
    } catch (error) {
      console.error("Failed to duplicate prompt:", error);
    }
  };

  const handleTogglePublic = async (prompt: Prompt) => {
    try {
      const response = await fetch(`/api/prompts/${prompt.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !prompt.isPublic }),
      });
      if (response.ok) {
        loadPrompts();
      }
    } catch (error) {
      console.error("Failed to update prompt:", error);
    }
  };

  return (
    <div className="flex-1 min-h-[calc(100vh-64px)] bg-dots">
      <div className="max-w-7xl mx-auto p-6 pt-24 pb-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 border-b-4 border-foreground pb-6">
          <div>
            <h1 className="text-5xl md:text-7xl font-sans font-black uppercase tracking-tighter leading-none mb-4">
              My Prompts
            </h1>
            <p className="text-xl font-mono font-bold opacity-80 uppercase tracking-widest text-accent">
              Personal instruction registry
            </p>
          </div>
          <Link href="/chat">
            <Button className="rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-hover transition-all font-sans font-bold uppercase tracking-wider text-lg h-14 px-8 mt-6 md:mt-0">
              <Plus className="w-5 h-5 mr-2" />
              NEW PROTOCOL
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-background border-4 border-foreground p-6 brutal-shadow">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground mb-2">Total Prompts</p>
            <p className="text-5xl font-sans font-black">{stats.total}</p>
          </div>
          <div className="bg-background border-4 border-foreground p-6 brutal-shadow">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground mb-2">Total Likes</p>
            <p className="text-5xl font-sans font-black text-accent">{stats.totalLikes}</p>
          </div>
          <div className="bg-background border-4 border-foreground p-6 brutal-shadow">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground mb-2">Total Copies</p>
            <p className="text-5xl font-sans font-black">{stats.totalCopies}</p>
          </div>
        </div>

        <div className="sticky top-16 bg-background/95 backdrop-blur z-40 py-6 border-b-4 border-foreground mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH REGISTRY..."
                className="pl-12 font-sans font-bold uppercase tracking-wider text-base h-14 rounded-none border-2 border-foreground bg-background focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all"
              />
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => setFilter("all")}
                variant="outline"
                className={`font-sans font-bold text-sm uppercase tracking-widest h-14 px-8 rounded-none border-2 border-foreground brutal-shadow-hover transition-all ${
                  filter === "all" ? "bg-accent text-black hover:bg-accent/90" : "bg-background hover:bg-foreground hover:text-background"
                }`}
              >
                ALL
              </Button>
              <Button
                onClick={() => setFilter("drafts")}
                variant="outline"
                className={`font-sans font-bold text-sm uppercase tracking-widest h-14 px-8 rounded-none border-2 border-foreground brutal-shadow-hover transition-all ${
                  filter === "drafts" ? "bg-accent text-black hover:bg-accent/90" : "bg-background hover:bg-foreground hover:text-background"
                }`}
              >
                DRAFTS
              </Button>
              <Button
                onClick={() => setFilter("published")}
                variant="outline"
                className={`font-sans font-bold text-sm uppercase tracking-widest h-14 px-8 rounded-none border-2 border-foreground brutal-shadow-hover transition-all ${
                  filter === "published" ? "bg-accent text-black hover:bg-accent/90" : "bg-background hover:bg-foreground hover:text-background"
                }`}
              >
                PUBLISHED
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-32 border-4 border-dashed border-foreground/20 bg-background">
            <MessageSquare className="h-16 w-16 mx-auto mb-6 text-foreground/20" />
            <p className="font-sans font-black text-2xl uppercase tracking-widest mb-6">
              {search || filter !== "all"
                ? "NO MATCHES FOUND"
                : "EMPTY REGISTRY"}
            </p>
            <Link href="/chat">
              <Button className="rounded-none border-2 border-foreground bg-foreground text-background hover:bg-accent hover:text-black hover:border-accent brutal-shadow-hover transition-all font-sans font-bold text-lg h-14 px-8 uppercase tracking-wide">
                Initialize First Protocol
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                showActions
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onTogglePublic={handleTogglePublic}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
