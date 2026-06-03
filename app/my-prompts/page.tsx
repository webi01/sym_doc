"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Prompt } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, MessageSquare } from "lucide-react";
import { toast } from "sonner";

function PromptCardSkeleton() {
  return (
    <div className="border border-border bg-card rounded-2xl flex flex-col brutal-shadow">
      <div className="p-5 flex-1 flex flex-col border-b border-border gap-3">
        <Skeleton className="h-6 w-3/4 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-5/6 rounded-lg" />
        <Skeleton className="h-4 w-4/6 rounded-lg" />
      </div>
      <div className="bg-foreground/5 p-4 flex items-center justify-between">
        <div className="flex gap-4">
          <Skeleton className="h-5 w-10 rounded-full" />
          <Skeleton className="h-5 w-10 rounded-full" />
        </div>
        <Skeleton className="h-8 w-16 rounded-xl" />
      </div>
    </div>
  );
}

export default function MyPromptsPage() {
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "drafts" | "published">("all");
  const [stats, setStats] = useState({
    total: 0,
    totalLikes: 0,
    totalCopies: 0,
  });
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("tab", "my");
      params.set("limit", "100");
      if (debouncedSearch) params.set("search", debouncedSearch);

      const response = await fetch(`/api/prompts?${params}`);
      if (response.ok) {
        const data = await response.json();
        let filtered = data.prompts || [];
        if (filter === "drafts")
          filtered = filtered.filter((p: Prompt) => !p.isPublic);
        else if (filter === "published")
          filtered = filtered.filter((p: Prompt) => p.isPublic);
        setPrompts(filtered);
        setStats({
          total: filtered.length,
          totalLikes: filtered.reduce(
            (sum: number, p: Prompt) => sum + p.likes,
            0,
          ),
          totalCopies: filtered.reduce(
            (sum: number, p: Prompt) => sum + p.copyCount,
            0,
          ),
        });
      }
    } catch {
      toast.error("Failed to load prompts");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filter]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  const handleEdit = (prompt: Prompt) => {
    router.push(`/chat?promptId=${prompt.id}`);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("Prompt deleted");
        loadPrompts();
      } else {
        toast.error("Failed to delete prompt");
      }
    } catch {
      toast.error("Failed to delete prompt");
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
          resultImageUrl: prompt.resultImageUrl,
          resultImageAlt: prompt.resultImageAlt,
        }),
      });
      if (response.ok) {
        toast.success("Prompt duplicated");
        loadPrompts();
      } else {
        toast.error("Failed to duplicate prompt");
      }
    } catch {
      toast.error("Failed to duplicate prompt");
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
      } else {
        toast.error("Failed to update prompt");
      }
    } catch {
      toast.error("Failed to update prompt");
    }
  };

  const filterButtons: {
    label: string;
    value: "all" | "drafts" | "published";
  }[] = [
    { label: "ALL", value: "all" },
    { label: "DRAFTS", value: "drafts" },
    { label: "PUBLISHED", value: "published" },
  ];

  return (
    <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-extrabold tracking-tight mb-3">
              My Prompts
            </h1>
            <p className="text-sm font-sans font-semibold text-accent">
              Personal instruction registry
            </p>
          </div>
          <Link href="/chat" className="mt-4 sm:mt-0">
            <Button className="rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-sm h-12 px-6">
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              New Protocol
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-8">
          {[
            { label: "Total Prompts", value: stats.total, accent: false },
            { label: "Total Likes", value: stats.totalLikes, accent: true },
            { label: "Total Copies", value: stats.totalCopies, accent: false },
          ].map(({ label, value, accent }) => (
            <div
              key={label}
              className="bg-card border border-border rounded-2xl p-4 sm:p-6 brutal-shadow"
            >
              <p className="text-[10px] sm:text-xs font-sans font-bold text-muted-foreground mb-1 sm:mb-2 leading-tight">
                {label}
              </p>
              <p
                className={`text-2xl sm:text-4xl font-sans font-extrabold ${accent ? "text-accent" : ""}`}
              >
                {loading ? (
                  <span className="inline-block h-8 sm:h-12 w-12 sm:w-16 bg-foreground/10 animate-pulse align-middle" />
                ) : (
                  value
                )}
              </p>
            </div>
          ))}
        </div>

        {/* Sticky filter bar */}
        <div className="sticky top-14 bg-background/95 backdrop-blur z-40 py-4 border-b border-border mb-8">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your prompts..."
                className="pl-12 font-sans font-medium text-sm sm:text-base h-11 sm:h-14 rounded-xl border border-border bg-card focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all"
              />
            </div>
            <div className="flex gap-2">
              {filterButtons.map(({ label, value }) => (
                <Button
                  key={value}
                  onClick={() => setFilter(value)}
                  variant="outline"
                  className={`flex-1 font-sans font-bold text-xs sm:text-sm h-10 sm:h-12 px-2 sm:px-6 rounded-xl border border-border transition-all brutal-shadow-sm-hover ${
                    filter === value
                      ? "bg-accent/15 border-accent/20 text-accent brutal-shadow-border"
                      : "bg-card hover:bg-foreground/5 text-muted-foreground"
                  }`}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <PromptCardSkeleton key={i} />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-32 border border-dashed border-border bg-card rounded-2xl px-4 brutal-shadow-sm">
            <MessageSquare className="h-16 w-16 mx-auto mb-6 text-foreground/20" />
            <p className="font-sans font-bold text-xl mb-4">
              {search || filter !== "all"
                ? "No matches found"
                : "Empty Registry"}
            </p>
            {!search && filter === "all" && (
              <Link href="/chat">
                <Button className="rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-sm h-12 px-6">
                  Initialize First Protocol
                </Button>
              </Link>
            )}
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
