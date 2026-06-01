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
    <div className="flex-1 min-h-[calc(100vh-64px)] bg-dots">
      <div className="max-w-7xl mx-auto p-6 pt-24 pb-12">
        <div className="mb-12 border-b-4 border-foreground pb-6">
          <h1 className="text-5xl md:text-7xl font-sans font-black uppercase tracking-tighter leading-none mb-4">
            Global
            <br />
            Registry
          </h1>
          <p className="text-xl font-mono font-bold opacity-80 uppercase tracking-widest text-accent">
            Discover optimized instructions
          </p>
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
                onClick={() => setTab("official")}
                variant="outline"
                className={`font-sans font-bold text-sm uppercase tracking-widest h-14 px-8 rounded-none border-2 border-foreground brutal-shadow-hover transition-all ${
                  tab === "official" ? "bg-accent text-black hover:bg-accent/90" : "bg-background hover:bg-foreground hover:text-background"
                }`}
              >
                Official
              </Button>
              <Button
                onClick={() => setTab("community")}
                variant="outline"
                className={`font-sans font-bold text-sm uppercase tracking-widest h-14 px-8 rounded-none border-2 border-foreground brutal-shadow-hover transition-all ${
                  tab === "community" ? "bg-accent text-black hover:bg-accent/90" : "bg-background hover:bg-foreground hover:text-background"
                }`}
              >
                Community
              </Button>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PromptCategory | "")}
              className="h-14 px-4 border-2 border-foreground bg-background font-sans font-bold text-sm uppercase tracking-widest rounded-none focus:outline-none focus:border-accent brutal-shadow-sm appearance-none cursor-pointer"
            >
              <option value="">ALL CATEGORIES</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "popular" | "newest" | "copies")}
              className="h-14 px-4 border-2 border-foreground bg-background font-sans font-bold text-sm uppercase tracking-widest rounded-none focus:outline-none focus:border-accent brutal-shadow-sm appearance-none cursor-pointer"
            >
              <option value="popular">MOST LIKED</option>
              <option value="copies">MOST COPIED</option>
              <option value="newest">NEWEST</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-32 border-4 border-dashed border-foreground/20">
            <p className="text-muted-foreground font-sans font-bold text-2xl uppercase tracking-widest">
              {search
                ? `NO MATCHES FOR "${search}"`
                : tab === "community"
                ? "NO COMMUNITY UPLOADS"
                : "NO OFFICIAL PROTOCOLS"}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-8">
              <span className="w-4 h-4 bg-accent inline-block border-2 border-foreground" />
              <p className="text-sm font-mono font-bold uppercase tracking-widest">
                {total} RECORDS FOUND
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <div className="flex-1 min-h-[calc(100vh-64px)] bg-dots flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
