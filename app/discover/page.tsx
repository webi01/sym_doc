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
    <div className="border border-border bg-card rounded-2xl flex flex-col shadow-none overflow-hidden">
      <div className="p-5 flex-1 flex flex-col border-b border-border gap-3">
        <Skeleton className="h-6 w-3/4" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
      <div className="bg-muted/30 p-4 flex items-center justify-between">
        <div className="flex gap-4">
          <Skeleton className="h-5 w-10" />
          <Skeleton className="h-5 w-10" />
        </div>
        <Skeleton className="h-8 w-16 rounded-xl" />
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
    <div className="flex-1 min-h-[calc(100vh-48px)] bg-dots">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        {/* Page Title Header */}
        <div className="mb-8 pb-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-extrabold tracking-tight text-foreground mb-2">
            Global Registry
          </h1>
          <p className="text-sm sm:text-base font-sans font-semibold text-muted-foreground">
            Discover, load, and fork community-optimized prompts and instructions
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
                className="w-full rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 font-sans font-bold text-xs h-11 flex items-center justify-center gap-2 shadow-none transition-all"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {mobileFiltersOpen ? "Hide Filters [-]" : "Show Filters [+]"}
              </Button>
            </div>

            {/* Sticky Sidebar filters - collapsible on mobile, always visible on desktop */}
            <div className={cn(
              "space-y-6 lg:block",
              mobileFiltersOpen ? "block" : "hidden"
            )}>
              
              {/* Registry Control Panel Panel */}
              <div className="border border-border bg-card p-5 rounded-2xl shadow-none space-y-2 hidden lg:block">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-accent">
                    Registry Panel
                  </p>
                  <span className="h-5 inline-flex items-center rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-sans font-bold text-accent">
                    Live Index
                  </span>
                </div>
                <p className="text-[11px] font-sans font-medium text-muted-foreground leading-relaxed">
                  Search, filter, and inspect optimized protocols.
                </p>
              </div>

              {/* Source selection */}
              <div className="border border-border bg-card p-5 rounded-2xl shadow-none space-y-3">
                <h3 className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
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
                        "w-full text-left px-3.5 py-2.5 border text-xs font-sans font-semibold rounded-xl transition-all flex items-center justify-between",
                        tab === item.value
                          ? "border-accent/15 bg-accent/10 text-accent font-bold"
                          : "border-border bg-card text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground"
                      )}
                    >
                      <span>{item.label}</span>
                      {tab === item.value && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Media Selection (Snapshots toggle) */}
              <div className="border border-border bg-card p-5 rounded-2xl shadow-none space-y-3">
                <h3 className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                  Media
                </h3>
                <button
                  onClick={() => setHasImage((val) => !val)}
                  className={cn(
                    "w-full text-left px-3.5 py-2.5 border text-xs font-sans font-semibold rounded-xl transition-all flex items-center justify-between",
                    hasImage
                      ? "border-accent/15 bg-accent/10 text-accent font-bold"
                      : "border-border bg-card text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground"
                  )}
                >
                  <span>WITH SNAPSHOTS</span>
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 shrink-0" />
                    {hasImage && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
                  </div>
                </button>
              </div>

              {/* Sort selection */}
              <div className="border border-border bg-card p-5 rounded-2xl shadow-none space-y-3">
                <h3 className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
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
                        "w-full text-left px-3.5 py-2.5 border text-xs font-sans font-semibold rounded-xl transition-all flex items-center justify-between",
                        sort === item.value
                          ? "border-accent/15 bg-accent/10 text-accent font-bold"
                          : "border-border bg-card text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground"
                      )}
                    >
                      <span>{item.label}</span>
                      {sort === item.value && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categories selection */}
              <div className="border border-border bg-card p-5 rounded-2xl shadow-none space-y-3">
                <h3 className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                  Categories
                </h3>
                <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  <button
                    onClick={() => setCategory("")}
                    className={cn(
                      "w-full text-left px-3.5 py-2.5 border text-xs font-sans font-semibold rounded-xl transition-all text-ellipsis overflow-hidden whitespace-nowrap flex items-center justify-between",
                      category === ""
                        ? "border-accent/15 bg-accent/10 text-accent font-bold"
                        : "border-border bg-card text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground"
                    )}
                  >
                    <span>ALL CATEGORIES</span>
                    {category === "" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    )}
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() =>
                        setCategory(category === cat.value ? "" : cat.value)
                      }
                      className={cn(
                        "w-full text-left px-3.5 py-2.5 border text-xs font-sans font-semibold rounded-xl transition-all text-ellipsis overflow-hidden whitespace-nowrap flex items-center justify-between",
                        category === cat.value
                          ? "border-accent/15 bg-accent/10 text-accent font-bold"
                          : "border-border bg-card text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground"
                      )}
                    >
                      <span>{cat.label}</span>
                      {category === cat.value && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset filter block */}
              {(debouncedSearch || category || sort !== "popular" || hasImage) && (
                <Button
                  onClick={resetFilters}
                  className="w-full rounded-xl border border-border bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground font-sans font-bold text-xs h-11 flex items-center justify-center gap-2 shadow-none transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                  Reset Filter Deck
                </Button>
              )}
            </div>
          </aside>

          {/* ================= MAIN REGISTRY VIEW AREA ================= */}
          <main className="flex-1 w-full space-y-6">
            
            {/* Search Input Bar */}
            <div className="relative border border-border bg-card rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-accent/40 focus-within:border-accent transition-all duration-200 shadow-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, task, tag, or prompt content..."
                className="pl-12 pr-12 font-sans font-medium text-sm sm:text-base h-12 rounded-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear registry search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg border border-border bg-background hover:bg-foreground/5 flex items-center justify-center transition-all shadow-none"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* View State Summary Panel */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border border-border bg-card/50 rounded-xl px-4 py-2.5 text-[11px] font-sans font-semibold text-muted-foreground/70 select-none">
              <p>
                Viewing: {tab === "official" ? "Official" : "Community"} ·{" "}
                {categoryLabel} · {sortLabel}
                {hasImage ? " · With Snapshots" : ""}
                {debouncedSearch ? ` · Search: ${debouncedSearch}` : ""}
              </p>
              {(debouncedSearch || category || sort !== "popular" || hasImage) && (
                <button
                  onClick={resetFilters}
                  className="self-start sm:self-auto text-[11px] font-sans font-bold text-accent hover:text-foreground transition-colors"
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
              <div className="text-center py-24 sm:py-32 border border-dashed border-border bg-card rounded-2xl px-4 shadow-none">
                <p className="text-muted-foreground font-sans font-bold text-lg mb-2">
                  {debouncedSearch
                    ? `No matches for “${debouncedSearch}”`
                    : tab === "community"
                      ? "No Community Uploads"
                      : "No Official Protocols"}
                </p>
                <p className="font-sans text-xs text-muted-foreground/60 mb-6 max-w-lg mx-auto leading-relaxed">
                  {tab === "community"
                    ? "Publish a prompt from the Studio to make it appear in the community registry."
                    : "Try removing filters or searching for a broader prompt objective."}
                </p>
                <Button
                  onClick={resetFilters}
                  variant="outline"
                  className="rounded-xl border border-border bg-card hover:bg-foreground/5 font-sans font-bold h-9 px-4 shadow-none transition-all duration-200"
                >
                  Reset Search
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-4">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
                  <p className="text-xs font-sans font-bold text-muted-foreground/80">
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
