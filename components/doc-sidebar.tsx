"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search, Copy, Check, ChevronDown, ChevronRight } from "lucide-react";

interface DocItem {
  title: string;
  href: string;
  category: string;
}

const CATEGORY_ICONS: Record<string, string> = {
  safety: "🛡️",
  formatting: "📝",
  roles: "👤",
  api: "🔌",
  utility: "🔧",
};

export function DocsSidebar() {
  const pathname = usePathname();
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const loadDocs = async () => {
      try {
        const res = await fetch("/api/docs");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setDocs(data);
        const categories = new Set<string>(data.map((d: DocItem) => d.category));
        setExpandedCategories(categories);
      } catch {
        setDocs([
          { title: "Content Filter Guard", href: "/docs/safety/content-filter", category: "safety" },
          { title: "Jailbreak Defense System", href: "/docs/safety/jailbreak-guard", category: "safety" },
          { title: "Strict JSON Output Enforcer", href: "/docs/formatting/json-strict", category: "formatting" },
          { title: "Markdown Format Enforcer", href: "/docs/formatting/markdown-strict", category: "formatting" },
          { title: "Expert Coding Assistant", href: "/docs/roles/coding-assistant", category: "roles" },
          { title: "Code Review Expert", href: "/docs/roles/technical-reviewer", category: "roles" },
        ]);
        setExpandedCategories(new Set(["safety", "formatting", "roles"]));
      }
    };
    loadDocs();
  }, []);

  const groupedDocs = docs.reduce(
    (acc, doc) => {
      if (!acc[doc.category]) acc[doc.category] = [];
      acc[doc.category].push(doc);
      return acc;
    },
    {} as Record<string, DocItem[]>,
  );

  const filteredDocs = searchQuery
    ? docs.filter(
        (doc) =>
          doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.category.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : null;

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleQuickCopy = async (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCopiedId(href);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Sidebar collapsible="offcanvas" side="left" className="w-auto z-50">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex flex-col space-y-3">
          <Link href="/">
            <h1 className="text-lg font-bold text-accent font-mono hover:opacity-80 transition-opacity">
              /SYMDOC
            </h1>
          </Link>
          <p className="text-xs text-muted-foreground font-mono">
            System Message Library
          </p>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-background border-border"
            />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <ScrollArea className="h-[calc(100vh-12rem)]">
          {searchQuery ? (
            <div className="py-2">
              {(filteredDocs as DocItem[]).length > 0 ? (
                <div className="space-y-1">
                  {(filteredDocs as DocItem[]).map((doc) => (
                    <Link key={doc.href} href={doc.href}>
                      <div
                        className={`flex items-center gap-2 p-2 rounded-md text-sm font-mono hover:bg-accent/10 transition-colors ${
                          pathname === doc.href ? "bg-accent/20" : ""
                        }`}
                      >
                        <span className="text-xs">{CATEGORY_ICONS[doc.category] || "📄"}</span>
                        <span className="flex-1 truncate">{doc.title}</span>
                        <button
                          onClick={(e) => handleQuickCopy(doc.href, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-accent/20 rounded"
                          title="Quick copy"
                        >
                          {copiedId === doc.href ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground font-mono p-3">
                  No results found
                </p>
              )}
            </div>
          ) : (
            <div className="py-2 space-y-1">
              {Object.entries(groupedDocs).map(([category, items]) => (
                <div key={category}>
                  <button
                    onClick={() => toggleCategory(category)}
                    className="flex items-center gap-2 w-full p-2 text-sm font-bold font-mono hover:bg-accent/5 rounded-md transition-colors"
                  >
                    {expandedCategories.has(category) ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                    <span>{CATEGORY_ICONS[category] || "📁"}</span>
                    <span className="capitalize">{category}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {items.length}
                    </span>
                  </button>
                  
                  {expandedCategories.has(category) && (
                    <div className="ml-4 space-y-0.5">
                      {items.map((doc) => (
                        <Link key={doc.href} href={doc.href}>
                          <div
                            className={`flex items-center gap-2 p-2 rounded-md text-sm font-mono hover:bg-accent/10 transition-colors ${
                              pathname === doc.href ? "bg-accent/20 font-semibold" : ""
                            }`}
                          >
                            <span className="flex-1 truncate">{doc.title}</span>
                            <button
                              onClick={(e) => handleQuickCopy(doc.href, e)}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-accent/20 rounded"
                              title="Quick copy"
                            >
                              {copiedId === doc.href ? (
                                <Check className="h-3 w-3 text-green-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SidebarContent>
    </Sidebar>
  );
}
