"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HomeSearch() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    sessionStorage.setItem("pendingChatMessage", q);
    router.push("/chat");
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="w-full max-w-2xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700"
    >
      <div className="relative flex items-center bg-background/80 backdrop-blur-md border border-border/80 rounded-2xl p-1.5 pr-2 focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-foreground/5 transition-all duration-200 shadow-xl shadow-black/[0.02]">
        {/* Sleek Terminal Prompt identifier instead of a generic search icon */}
        <div className="flex items-center justify-center pl-3 text-muted-foreground/50 shrink-0 select-none">
          <Terminal className="w-4 h-4" />
        </div>

        {/* Clean native input to avoid fighting default design-system input ring behaviors */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Describe the agent you want to build..."
          className="w-full h-11 bg-transparent px-3 text-sm md:text-base text-foreground placeholder:text-muted-foreground/50 focus:outline-none border-0 ring-0 min-w-0"
        />

        {/* Clean keyboard shortcut integration — hides cleanly when input has focus or long text */}
        {!searchQuery && (
          <div className="hidden md:flex items-center gap-1 px-2 text-muted-foreground pointer-events-none transition-opacity duration-150">
            <kbd className="h-5 min-w-[20px] inline-flex items-center justify-center text-[10px] font-mono rounded border border-border bg-muted/50 px-1 select-none">
              ⌘
            </kbd>
            <kbd className="h-5 min-w-[20px] inline-flex items-center justify-center text-[10px] font-mono rounded border border-border bg-muted/50 px-1 select-none">
              K
            </kbd>
          </div>
        )}

        <Button
          type="submit"
          size="sm"
          className="h-9 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-medium px-4 shadow-none transition-all duration-150 flex items-center gap-1.5 shrink-0 group border-0"
        >
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Button>
      </div>
    </form>
  );
}
