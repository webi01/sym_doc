"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Prompt, PromptCategory } from "@/types/prompt";
import { CATEGORIES } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Camera, Search, Loader2, X } from "lucide-react";
import { toast } from "sonner";

function PromptCardSkeleton() {
  return (
    <div className="border-2 border-foreground bg-background flex flex-col brutal-shadow-hover">
      <div className="p-5 flex-1 flex flex-col border-b-2 border-foreground gap-3">
        <Skeleton className="h-6 w-3/4" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
      <div className="bg-foreground/10 p-4 flex items-center justify-between">
        <div className="flex gap-4">
          <Skeleton className="h-5 w-10" />
          <Skeleton className="h-5 w-10" />
        </div>
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

function DiscoverContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState<"official" | "community">(
    (searchParams.get("tab") as "official" | "community") || "official",
  );
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    searchParams.get("search") || "",
  );
  const [category, setCategory] = useState<PromptCategory | "">(
    (searchParams.get("category") as PromptCategory | null) || "",
  );
  const [sort, setSort] = useState<"popular" | "newest" | "copies">(
    (searchParams.get("sort") as "popular" | "newest" | "copies" | null) ||
      "popular",
  );
  const [hasImage, setHasImage] = useState(
    searchParams.get("hasImage") === "true",
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const categoryLabel = category
    ? CATEGORIES.find((cat) => cat.value === category)?.label || category
    : "All Categories";
  const sortLabel =
    sort === "popular"
      ? "Most Liked"
      : sort === "copies"
        ? "Most Copied"
        : "Newest";
  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setSort("popular");
    setHasImage(false);
  };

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
      params.set("tab", tab);
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (category) params.set("category", category);
      if (sort !== "popular") params.set("sort", sort);
      if (hasImage) params.set("hasImage", "true");
      params.set("limit", "20");

      const routeParams = new URLSearchParams(params);
      routeParams.delete("limit");
      router.replace(
        routeParams.toString() ? `/discover?${routeParams}` : "/discover",
        { scroll: false },
      );

      const response = await fetch(`/api/prompts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPrompts(data.prompts);
        setTotal(data.total);
      } else {
        toast.error("Failed to load prompts");
      }
    } catch {
      toast.error("Failed to load prompts");
    } finally {
      setLoading(false);
    }
  }, [tab, debouncedSearch, category, sort, hasImage, router]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  return (
    <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        <div className="mb-8 border-b-4 border-foreground pb-6">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-sans font-black uppercase tracking-tighter leading-none mb-3">
            Global
            <br />
            Registry
          </h1>
          <p className="text-base sm:text-xl font-mono font-bold opacity-80 uppercase tracking-widest text-accent">
            Discover optimized instructions
          </p>
        </div>

        {/* Sticky filter bar */}
        <div className="sticky top-14 bg-background/95 backdrop-blur z-40 py-4 border-b-4 border-foreground mb-8">
          <div className="flex flex-col gap-3 border-4 border-foreground bg-background p-3 sm:p-4 brutal-shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b-2 border-foreground pb-3">
              <div>
                <p className="text-[10px] font-mono font-black uppercase tracking-widest text-accent mb-1">
                  Registry control panel
                </p>
                <p className="text-xs font-mono uppercase tracking-widest text-foreground/50">
                  Search, filter, and inspect prompts with example snapshots.
                </p>
              </div>
              <span className="hidden sm:inline-flex h-8 items-center border-2 border-foreground bg-accent px-3 text-[10px] font-mono font-black uppercase tracking-widest text-black">
                Live Index
              </span>
            </div>

            {/* Search — full width always */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH BY TITLE, TASK, TAG, OR PROMPT CONTENT..."
                className="pl-12 pr-12 font-sans font-bold uppercase tracking-wider text-sm sm:text-base h-13 rounded-none border-2 border-foreground bg-background focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear registry search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 border-2 border-foreground bg-background hover:bg-foreground hover:text-background flex items-center justify-center transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filters row — wraps on mobile */}
            <div className="flex flex-wrap gap-2 md:gap-3">
              {(["official", "community"] as const).map((t) => (
                <Button
                  key={t}
                  onClick={() => setTab(t)}
                  variant="outline"
                  className={`font-sans font-bold text-xs md:text-sm uppercase tracking-widest h-10 md:h-12 px-4 md:px-6 rounded-none border-2 border-foreground brutal-shadow-hover transition-all flex-1 sm:flex-none ${
                    tab === t
                      ? "bg-accent text-black hover:bg-accent/90"
                      : "bg-background hover:bg-foreground hover:text-background"
                  }`}
                >
                  {t === "official" ? "Official" : "Community"}
                </Button>
              ))}

              <button
                onClick={() => setHasImage((value) => !value)}
                className={`font-sans font-bold text-xs md:text-sm uppercase tracking-widest h-10 md:h-12 px-4 md:px-6 rounded-none border-2 border-foreground brutal-shadow-hover transition-all flex-1 sm:flex-none inline-flex items-center justify-center gap-2 ${
                  hasImage
                    ? "bg-accent text-black hover:bg-accent/90"
                    : "bg-background hover:bg-foreground hover:text-background"
                }`}
                aria-pressed={hasImage}
              >
                <Camera className="h-4 w-4" />
                With Snapshots
              </button>

              <label className="sr-only" htmlFor="registry-category-filter">
                Filter registry by category
              </label>
              <select
                id="registry-category-filter"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PromptCategory | "")
                }
                className="h-10 md:h-12 px-3 border-2 border-foreground bg-background font-sans font-bold text-xs md:text-sm uppercase tracking-widest rounded-none focus:outline-none focus:border-accent brutal-shadow-sm appearance-none cursor-pointer flex-1 sm:flex-none min-w-0"
              >
                <option value="">ALL CATEGORIES</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="registry-sort-filter">
                Sort registry prompts
              </label>
              <select
                id="registry-sort-filter"
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value as "popular" | "newest" | "copies")
                }
                className="h-10 md:h-12 px-3 border-2 border-foreground bg-background font-sans font-bold text-xs md:text-sm uppercase tracking-widest rounded-none focus:outline-none focus:border-accent brutal-shadow-sm appearance-none cursor-pointer flex-1 sm:flex-none min-w-0"
              >
                <option value="popular">MOST LIKED</option>
                <option value="copies">MOST COPIED</option>
                <option value="newest">NEWEST</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() =>
                    setCategory(category === cat.value ? "" : cat.value)
                  }
                  className={`px-3 py-1.5 border-2 text-[10px] font-mono font-black uppercase tracking-widest transition-all brutal-shadow-hover ${
                    category === cat.value
                      ? "border-foreground bg-accent text-black"
                      : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-2 border-foreground/20 bg-foreground/5 px-3 py-2">
              <p className="text-[10px] font-mono font-black uppercase tracking-widest text-foreground/60">
                Viewing: {tab === "official" ? "Official" : "Community"} ·{" "}
                {categoryLabel} · {sortLabel}
                {hasImage ? " · With Snapshots" : ""}
                {debouncedSearch ? ` · Search: ${debouncedSearch}` : ""}
              </p>
              {(debouncedSearch ||
                category ||
                sort !== "popular" ||
                hasImage) && (
                <button
                  onClick={resetFilters}
                  className="self-start sm:self-auto text-[10px] font-mono font-black uppercase tracking-widest text-accent hover:text-foreground transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <PromptCardSkeleton key={i} />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-24 sm:py-32 border-4 border-dashed border-foreground/20 bg-background/70 px-4">
            <p className="text-muted-foreground font-sans font-bold text-2xl uppercase tracking-widest mb-4">
              {debouncedSearch
                ? `NO MATCHES FOR “${debouncedSearch}”`
                : tab === "community"
                  ? "NO COMMUNITY UPLOADS"
                  : "NO OFFICIAL PROTOCOLS"}
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-foreground/50 mb-6 max-w-lg mx-auto leading-relaxed">
              {tab === "community"
                ? "Publish a prompt from the Studio to make it appear in the community registry."
                : "Try removing filters or searching for a broader prompt objective."}
            </p>
            <Button
              onClick={resetFilters}
              variant="outline"
              className="rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background font-sans font-black uppercase tracking-widest brutal-shadow-hover"
            >
              Reset Search
            </Button>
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
        <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
