"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Prompt, PromptCategory } from "@/types/prompt";
import { CATEGORIES } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";

function DiscoverContent() {
  const searchParams = useSearchParams();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState<"official" | "community">(
    (searchParams.get("tab") as "official" | "community") || "official"
  );
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState<PromptCategory | "">("");
  const [sort, setSort] = useState<"popular" | "newest" | "copies">("popular");

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("tab", tab);
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      params.set("sort", sort);
      params.set("limit", "20");

      const response = await fetch(`/api/prompts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPrompts(data.prompts);
        setTotal(data.total);
      }
    } catch (error) {
      console.error("Failed to load prompts:", error);
    } finally {
      setLoading(false);
    }
  }, [tab, search, category, sort]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-mono mb-2">Discover Prompts</h1>
          <p className="text-muted-foreground font-mono">
            Browse official and community-created system prompts
          </p>
        </div>

        <div className="sticky top-0 bg-background z-10 py-4 border-b border-border mb-6">
          <div className="flex flex-col md:flex-row gap-4">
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
                onClick={() => setTab("official")}
                variant={tab === "official" ? "default" : "outline"}
                className={`font-mono text-sm rounded-none ${
                  tab === "official" ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                Official
              </Button>
              <Button
                onClick={() => setTab("community")}
                variant={tab === "community" ? "default" : "outline"}
                className={`font-mono text-sm rounded-none ${
                  tab === "community" ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                Community
              </Button>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PromptCategory | "")}
              className="h-10 px-3 border border-border bg-background font-mono text-sm rounded-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "popular" | "newest" | "copies")}
              className="h-10 px-3 border border-border bg-background font-mono text-sm rounded-none"
            >
              <option value="popular">Most Liked</option>
              <option value="copies">Most Copied</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground font-mono">
              {search
                ? `No prompts found for "${search}". Try different keywords.`
                : tab === "community"
                ? "No community prompts yet. Be the first to publish one!"
                : "No official prompts available."}
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground font-mono mb-4">
              {total} prompt{total !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {prompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 overflow-auto bg-background flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
