"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Terminal,
  Search,
  Sparkles,
  Compass,
  User,
  Settings,
  HelpCircle,
  SunMoon,
  X,
} from "lucide-react";

export function CommandPalette() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPalette = () => {
    setQuery("");
    setSelectedIndex(0);
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const closePalette = () => setIsOpen(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) closePalette();
        else openPalette();
      } else if (e.key === "Escape") {
        closePalette();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const items = [
    {
      icon: Sparkles,
      title: "Go to Chat Studio",
      action: () => router.push("/chat"),
      category: "Navigation",
    },
    {
      icon: Compass,
      title: "Discover Prompts",
      action: () => router.push("/discover"),
      category: "Navigation",
    },
    {
      icon: User,
      title: "My Prompts Workspace",
      action: () => router.push("/my-prompts"),
      category: "Navigation",
    },
    {
      icon: Settings,
      title: "Account Settings",
      action: () => router.push("/settings"),
      category: "Navigation",
    },
    {
      icon: HelpCircle,
      title: "Help & FAQ Support",
      action: () => router.push("/support"),
      category: "Navigation",
    },
    {
      icon: SunMoon,
      title: "Toggle Light/Dark Theme",
      action: () => setTheme(theme === "dark" ? "light" : "dark"),
      category: "Preferences",
    },
  ];

  const filteredItems = query
    ? items.filter((item) => {
        const title = item.title.toLowerCase();
        const q = query.toLowerCase();
        // exact substring first, then fuzzy (all chars in order)
        if (title.includes(q)) return true;
        let qi = 0;
        for (let i = 0; i < title.length && qi < q.length; i++) {
          if (title[i] === q[qi]) qi++;
        }
        return qi === q.length;
      })
    : items;

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setSelectedIndex(0);
  };

  const handleSelect = (index: number) => {
    filteredItems[index]?.action();
    closePalette();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + filteredItems.length) % filteredItems.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSelect(selectedIndex);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-150 flex items-start justify-center p-4 pt-[15vh]">
      <div className="bg-background border-4 border-foreground rounded-none w-full max-w-lg brutal-shadow flex flex-col max-h-[60vh] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        <div className="p-4 border-b-4 border-foreground bg-accent flex items-center justify-between text-black">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            <span className="font-black font-sans uppercase tracking-tighter text-base">
              Quick Navigate
            </span>
          </div>
          <button
            onClick={closePalette}
            aria-label="Close command palette"
            className="border-2 border-transparent hover:border-black p-0.5 transition-colors focus-visible:outline-none focus-visible:border-black"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative p-4 border-b-2 border-foreground bg-muted/25">
          <Search className="absolute left-7 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command to dispatch..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="w-full h-11 pl-10 pr-4 border-2 border-foreground bg-background font-mono font-bold text-sm focus-visible:outline-none focus-visible:ring-0 brutal-shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-dots">
          {filteredItems.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground font-mono text-xs">
              No executable commands found for “{query}”
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = selectedIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => handleSelect(index)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between font-mono text-xs border-2 transition-all focus-visible:outline-none focus-visible:border-accent ${
                    isSelected
                      ? "bg-accent border-foreground text-black font-bold brutal-shadow-sm"
                      : "bg-background border-transparent text-foreground hover:bg-accent/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${isSelected ? "text-black" : "text-accent"}`}
                    />
                    <span>{item.title}</span>
                  </div>
                  <span
                    className={`text-[9px] uppercase tracking-widest px-2 py-0.5 border ${
                      isSelected
                        ? "border-black/30 text-black/70 bg-black/5"
                        : "border-border text-muted-foreground bg-muted/50"
                    }`}
                  >
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="p-3 border-t-2 border-foreground bg-background flex items-center justify-between text-[10px] font-mono text-muted-foreground px-4">
          <div className="flex gap-4">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
            <span>esc to close</span>
          </div>
          <span className="font-bold text-foreground/60 tracking-widest uppercase">
            SYMDOC OS
          </span>
        </div>
      </div>
    </div>
  );
}
