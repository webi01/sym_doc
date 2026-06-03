"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomeSearch() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [placeholderText, setPlaceholderText] = useState("Describe the agent you want to build...");

  useEffect(() => {
    const placeholders = [
      "Describe the agent you want to build...",
      "Review React code for security vulnerabilities...",
      "Create an incident response protocol...",
      "Build a customer support agent...",
    ];
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % placeholders.length;
      setPlaceholderText(placeholders[index]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    sessionStorage.setItem("pendingChatMessage", q);
    router.push("/chat");
  };

  return (
    <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl relative mb-10 group animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-500">
      <div className="relative bg-background/80 backdrop-blur-xl border border-border/80 focus-within:border-foreground/30 focus-within:ring-2 ring-foreground/5 rounded-2xl p-2 flex items-center transition-all duration-300 shadow-sm">
        <Search className="w-5 h-5 ml-3 text-muted-foreground/50 shrink-0" />
        <Input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholderText}
          className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent h-12 sm:h-14 text-base sm:text-lg px-4 w-full text-foreground placeholder:text-muted-foreground/50 shadow-none font-medium transition-all"
        />
        <div className="hidden sm:flex items-center gap-1 mr-4">
          <kbd className="h-6 px-2 text-[11px] font-mono font-medium rounded border border-border bg-muted/50 text-muted-foreground flex items-center">⌘</kbd>
          <kbd className="h-6 px-2 text-[11px] font-mono font-medium rounded border border-border bg-muted/50 text-muted-foreground flex items-center">K</kbd>
        </div>
        <Button
          type="submit"
          className="h-10 sm:h-12 px-6 shrink-0 rounded-xl bg-foreground text-background hover:bg-foreground/90 transition-transform font-bold shadow-none"
        >
          Go
        </Button>
      </div>
    </form>
  );
}
