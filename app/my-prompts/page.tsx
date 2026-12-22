"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Prompt } from "@/types/prompt";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, MessageSquare, Database, Heart, Copy } from "lucide-react";
import { toast } from "sonner";

function PromptCardSkeleton() {
  return (
    <div className="border border-border bg-card rounded-2xl flex flex-col">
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

  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const loadPrompts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.set("tab", "my");
      params.set("limit", "50");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (filter === "drafts") params.set("isPublic", "false");
      else if (filter === "published") params.set("isPublic", "true");

      const response = await fetch(`/api/prompts?${params}`);
      if (response.ok) {
        const data = await response.json();
        const fetchedPrompts = data.prompts || [];
        setPrompts(fetchedPrompts);
        setStats({
          total: data.total ?? fetchedPrompts.length,
          totalLikes: fetchedPrompts.reduce(
            (sum: number, p: Prompt) => sum + p.likes,
            0,
          ),
          totalCopies: fetchedPrompts.reduce(
            (sum: number, p: Prompt) => sum + p.copyCount,
            0,
          ),
        });
      }
    } catch {
      toast.error("Failed to load prompts");
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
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
          type: prompt.type,
          useCase: prompt.useCase,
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
    { label: "All", value: "all" },
    { label: "Drafts", value: "drafts" },
    { label: "Published", value: "published" },
  ];

  return (
    <div className="flex-1 min-h-screen bg-dots pt-16">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Main Section (Col span 8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header Block */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-foreground">
                  My Prompts
                </h1>
                <p className="text-xs font-sans font-medium text-muted-foreground mt-0.5">
                  Your drafts and published prompts
                </p>
              </div>
              <Link href="/chat" className="shrink-0 w-full sm:w-auto">
                <Button className="w-full sm:w-auto rounded-xl border border-border bg-primary text-primary-foreground hover:bg-primary/90 transition-all font-sans font-bold text-xs h-10 px-4">
                  <Plus className="w-4 h-4 mr-1.5" />
                  New Prompt
                </Button>
              </Link>
            </div>

            {/* Compact Search and Filters inline */}
            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your prompts..."
                  className="pl-10 font-sans text-xs h-10 rounded-xl border border-border bg-card/50 focus-visible:ring-0 focus-visible:border-accent transition-all"
                />
              </div>
              <div className="flex gap-1.5 shrink-0 w-full sm:w-auto">
                {filterButtons.map(({ label, value }) => (
                  <Button
                    key={value}
                    onClick={() => setFilter(value)}
                    variant="outline"
                    className={`flex-1 sm:flex-none font-sans font-bold text-[10px] uppercase tracking-wider h-10 px-4 rounded-xl border border-border transition-all ${
                      filter === value
                        ? "bg-accent/15 border-accent/20 text-accent"
                        : "bg-card hover:bg-foreground/5 hover:text-foreground text-muted-foreground"
                    }`}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Main Content Grid */}
            {loading && isInitialLoad ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <PromptCardSkeleton key={i} />
                ))}
              </div>
            ) : prompts.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-border bg-card rounded-2xl px-4">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 text-foreground/20" />
                <p className="font-sans font-bold text-lg mb-2 text-foreground">
                  {search || filter !== "all" ? "No matches found" : "No prompts yet"}
                </p>
                <p className="text-xs text-muted-foreground/60 max-w-sm mx-auto mb-6">
                  {search || filter !== "all" 
                    ? "Try resetting filters or adjusting search parameters." 
                    : "Initialize a prompt engineering session in the studio to start building."}
                </p>
                {!search && filter === "all" && (
                  <Link href="/chat">
                    <Button className="rounded-xl border border-border bg-primary text-primary-foreground hover:bg-primary/90 transition-all font-sans font-bold text-xs h-11 px-5">
                      Create your first prompt
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          {/* Right Sidebar Section (Col span 4) */}
          <aside className="lg:col-span-4 space-y-6">

            {/* Stats Card */}
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-sans font-bold text-foreground/70 uppercase tracking-wider">
                Your stats
              </h3>
              <div className="space-y-3 font-sans text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    Total prompts
                  </span>
                  <span className="font-bold text-foreground">
                    {loading ? "—" : stats.total}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Likes received
                  </span>
                  <span className="font-bold text-foreground">
                    {loading ? "—" : stats.totalLikes}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground flex items-center gap-2">
                    <Copy className="w-4 h-4" />
                    Times copied
                  </span>
                  <span className="font-bold text-foreground">
                    {loading ? "—" : stats.totalCopies}
                  </span>
                </div>
              </div>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}
