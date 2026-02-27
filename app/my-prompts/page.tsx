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
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold font-mono mb-2">My Prompts</h1>
            <p className="text-muted-foreground font-mono">
              Manage your saved prompts
            </p>
          </div>
          <Link href="/chat">
            <Button className="bg-accent text-accent-foreground font-mono rounded-none">
              <Plus className="w-4 h-4 mr-2" />
              New Prompt
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-muted/30 rounded-none">
          <div>
            <p className="text-xs text-muted-foreground font-mono">Total Prompts</p>
            <p className="text-2xl font-bold font-mono">{stats.total}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-mono">Total Likes</p>
            <p className="text-2xl font-bold font-mono">{stats.totalLikes}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-mono">Total Copies</p>
            <p className="text-2xl font-bold font-mono">{stats.totalCopies}</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prompts..."
              className="pl-9 font-mono rounded-none"
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setFilter("all")}
              variant={filter === "all" ? "default" : "outline"}
              className={`font-mono text-sm rounded-none ${
                filter === "all" ? "bg-accent text-accent-foreground" : ""
              }`}
            >
              All
            </Button>
            <Button
              onClick={() => setFilter("drafts")}
              variant={filter === "drafts" ? "default" : "outline"}
              className={`font-mono text-sm rounded-none ${
                filter === "drafts" ? "bg-accent text-accent-foreground" : ""
              }`}
            >
              Drafts
            </Button>
            <Button
              onClick={() => setFilter("published")}
              variant={filter === "published" ? "default" : "outline"}
              className={`font-mono text-sm rounded-none ${
                filter === "published" ? "bg-accent text-accent-foreground" : ""
              }`}
            >
              Published
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-16">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-muted-foreground font-mono mb-4">
              {search || filter !== "all"
                ? "No prompts match your filters"
                : "You haven't saved any prompts yet"}
            </p>
            <Link href="/chat">
              <Button className="font-mono rounded-none">
                Start in the Chat Studio
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
