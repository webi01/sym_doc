"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Prompt, PromptCategory } from "@/types/prompt";
import { CATEGORIES } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Camera, Search, Loader2, X, SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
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
        {/* Page Title Header */}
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

        {/* Responsive Grid Layout: Sidebar Filter panel + Main content area */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* ================= SIDEBAR FILTER COLUMN ================= */}
          <aside className="w-full lg:w-80 shrink-0 lg:sticky lg:top-20 z-30 space-y-4">
            
            {/* Mobile filter button (collapsible trigger) */}
            <div className="lg:hidden w-full">
              <Button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                className="w-full rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-sm font-sans font-bold uppercase tracking-wider text-sm h-12 flex items-center justify-center gap-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {mobileFiltersOpen ? "HIDE FILTERS [-]" : "SHOW FILTERS [+]"}
              </Button>
            </div>

            {/* Sticky Sidebar filters - collapsible on mobile, always visible on desktop */}
            <div className={cn(
              "space-y-6 lg:block",
              mobileFiltersOpen ? "block" : "hidden"
            )}>
              
              {/* Registry Control Panel Panel */}
              <div className="border-4 border-foreground bg-background p-4 brutal-shadow space-y-2 hidden lg:block">
                <div className="flex items-center justify-between border-b-2 border-foreground pb-2">
                  <p className="text-[10px] font-mono font-black uppercase tracking-widest text-accent">
                    Registry Panel
                  </p>
                  <span className="h-5 inline-flex items-center border-2 border-foreground bg-accent px-1.5 text-[9px] font-mono font-black uppercase tracking-widest text-black">
                    Live Index
                  </span>
                </div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-foreground/50 leading-relaxed">
                  Search, filter, and inspect optimized protocols.
                </p>
              </div>

              {/* Source selection */}
              <div className="border-4 border-foreground bg-background p-4 brutal-shadow space-y-3">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <span className="w-2 h-2 bg-accent inline-block border border-foreground" />
                  Source
                </h3>
                <div className="flex flex-col gap-2">
                  {([
                    { value: "official", label: "OFFICIAL" },
                    { value: "community", label: "COMMUNITY" },
                  ] as const).map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setTab(item.value)}
                      className={cn(
                        "w-full text-left px-3 py-2 border-2 text-xs font-mono font-bold uppercase tracking-widest transition-all brutal-shadow-sm",
                        tab === item.value
                          ? "border-foreground bg-accent text-black"
                          : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground hover:border-2"
                      )}
                    >
                      {tab === item.value ? "[•] " : "[ ] "}
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Media Selection (Snapshots toggle) */}
              <div className="border-4 border-foreground bg-background p-4 brutal-shadow space-y-3">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <span className="w-2 h-2 bg-accent inline-block border border-foreground" />
                  Media
                </h3>
                <button
                  onClick={() => setHasImage((val) => !val)}
                  className={cn(
                    "w-full text-left px-3 py-2 border-2 text-xs font-mono font-bold uppercase tracking-widest transition-all brutal-shadow-sm flex items-center justify-between",
                    hasImage
                      ? "border-foreground bg-accent text-black"
                      : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground hover:border-2"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {hasImage ? "[•]" : "[ ]"} WITH SNAPSHOTS
                  </span>
                  <Camera className="h-4 w-4 shrink-0" />
                </button>
              </div>

              {/* Sort selection */}
              <div className="border-4 border-foreground bg-background p-4 brutal-shadow space-y-3">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <span className="w-2 h-2 bg-accent inline-block border border-foreground" />
                  Sort Order
                </h3>
                <div className="flex flex-col gap-2">
                  {([
                    { value: "popular", label: "MOST LIKED" },
                    { value: "copies", label: "MOST COPIED" },
                    { value: "newest", label: "NEWEST" },
                  ] as const).map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setSort(item.value)}
                      className={cn(
                        "w-full text-left px-3 py-2 border-2 text-xs font-mono font-bold uppercase tracking-widest transition-all brutal-shadow-sm",
                        sort === item.value
                          ? "border-foreground bg-accent text-black"
                          : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground hover:border-2"
                      )}
                    >
                      {sort === item.value ? "[•] " : "[ ] "}
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categories selection */}
              <div className="border-4 border-foreground bg-background p-4 brutal-shadow space-y-3">
                <h3 className="text-xs font-mono font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <span className="w-2 h-2 bg-accent inline-block border border-foreground" />
                  Categories
                </h3>
                <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  <button
                    onClick={() => setCategory("")}
                    className={cn(
                      "w-full text-left px-3 py-2 border-2 text-xs font-mono font-bold uppercase tracking-widest transition-all text-ellipsis overflow-hidden whitespace-nowrap brutal-shadow-sm",
                      category === ""
                        ? "border-foreground bg-accent text-black"
                        : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground hover:border-2"
                    )}
                  >
                    {category === "" ? "[•] " : "[ ] "}
                    ALL CATEGORIES
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() =>
                        setCategory(category === cat.value ? "" : cat.value)
                      }
                      className={cn(
                        "w-full text-left px-3 py-2 border-2 text-xs font-mono font-bold uppercase tracking-widest transition-all text-ellipsis overflow-hidden whitespace-nowrap brutal-shadow-sm",
                        category === cat.value
                          ? "border-foreground bg-accent text-black"
                          : "border-foreground/30 bg-background text-foreground/60 hover:border-foreground hover:text-foreground hover:border-2"
                      )}
                    >
                      {category === cat.value ? "[•] " : "[ ] "}
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset filter block */}
              {(debouncedSearch || category || sort !== "popular" || hasImage) && (
                <Button
                  onClick={resetFilters}
                  className="w-full rounded-none border-2 border-foreground bg-foreground text-background hover:bg-accent hover:text-black brutal-shadow-sm font-sans font-black uppercase tracking-widest text-xs h-12 flex items-center justify-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  RESET FILTER DECK
                </Button>
              )}
            </div>
          </aside>

          {/* ================= MAIN REGISTRY VIEW AREA ================= */}
          <main className="flex-1 w-full space-y-6">
            
            {/* Search Input Bar */}
            <div className="relative border-4 border-foreground bg-background brutal-shadow-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH BY TITLE, TASK, TAG, OR PROMPT CONTENT..."
                className="pl-12 pr-12 font-sans font-bold uppercase tracking-wider text-sm sm:text-base h-14 rounded-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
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

            {/* View State Summary Panel */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-2 border-foreground/20 bg-foreground/5 px-3 py-2 text-[10px] font-mono font-black uppercase tracking-widest text-foreground/60">
              <p>
                Viewing: {tab === "official" ? "Official" : "Community"} ·{" "}
                {categoryLabel} · {sortLabel}
                {hasImage ? " · With Snapshots" : ""}
                {debouncedSearch ? ` · Search: ${debouncedSearch}` : ""}
              </p>
              {(debouncedSearch || category || sort !== "popular" || hasImage) && (
                <button
                  onClick={resetFilters}
                  className="self-start sm:self-auto text-[10px] font-mono font-black uppercase tracking-widest text-accent hover:text-foreground transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Results Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                <div className="flex items-center gap-4 mb-4">
                  <span className="w-4 h-4 bg-accent inline-block border-2 border-foreground" />
                  <p className="text-sm font-mono font-bold uppercase tracking-widest">
                    {total} RECORDS FOUND
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {prompts.map((prompt) => (
                    <PromptCard key={prompt.id} prompt={prompt} />
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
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
