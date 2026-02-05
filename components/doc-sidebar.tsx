"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarProvider,
  SidebarHeader,
  SidebarContent,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

interface DocItem {
  title: string;
  href: string;
  category: string;
}

export function DocsSidebar() {
  const pathname = usePathname();
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadDocs = async () => {
      try {
        const res = await fetch("/api/docs");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setDocs(data);
      } catch {
        setDocs([
          {
            title: "Content Filter Guard",
            href: "/docs/safety/content-filter",
            category: "safety",
          },
          {
            title: "Jailbreak Defense System",
            href: "/docs/safety/jailbreak-guard",
            category: "safety",
          },
          {
            title: "Strict JSON Output Enforcer",
            href: "/docs/formatting/json-strict",
            category: "formatting",
          },
          {
            title: "Markdown Format Enforcer",
            href: "/docs/formatting/markdown-strict",
            category: "formatting",
          },
          {
            title: "Expert Coding Assistant",
            href: "/docs/roles/coding-assistant",
            category: "roles",
          },
          {
            title: "Code Review Expert",
            href: "/docs/roles/technical-reviewer",
            category: "roles",
          },
        ]);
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

  return (
      <Sidebar collapsible="offcanvas" side="left" className="w-auto z-50">
        <SidebarHeader className="p-4 border-b border-border">
          <div className="flex flex-col space-y-2">
            <Link href="/">
              <h1 className="text-lg font-bold text-accent font-mono hover:opacity-80 transition-opacity">
                SYMDOC
              </h1>
            </Link>
            <p className="text-xs text-muted-foreground font-mono">
              System Message Library
            </p>
            <div className="relative mt-2">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-sm bg-background border-border"
              />
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-4 m-0">
          {/* Support link */}
          <Link href="/support" className="self-start text-sm">
            <Button
              variant="ghost"
              className={`w-full text-base font-mono p-0 ${
                pathname === "/support"
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-secondary"
              }`}
            >
              Support
            </Button>
          </Link>

          <ScrollArea className=" space-y-3">
            {searchQuery ? (
              (filteredDocs as DocItem[]).length > 0 ? (
                (filteredDocs as DocItem[]).map((doc) => (
                  <Link key={doc.href} href={doc.href}>
                    <Button
                      variant="ghost"
                      className={`text-base font-mono text-left w-auto ${
                        pathname === doc.href
                          ? "bg-accent text-accent-foreground"
                          : ""
                      }`}
                    >
                      {doc.title}
                    </Button>
                  </Link>
                ))
              ) : (
                <p className="text-xs text-muted-foreground font-mono p-2">
                  No results found
                </p>
              )
            ) : (
              <Accordion
                type="multiple"
                defaultValue={Object.keys(groupedDocs)}
              >
                {Object.entries(groupedDocs).map(([category, items]) => (
                  <AccordionItem key={category} value={category}>
                    <AccordionTrigger className="text-base font-bold font-mono flex justify-between w-full">
                      {category}
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col item-start space-y-1 self-start w-full">
                      {items.map((doc) => (
                        <Link
                          key={doc.href}
                          href={doc.href}
                          className=" text-wrap w-full"
                        >
                          <Button
                            variant="ghost"
                            className={`text-sm font-mono w-full justify-start text-left ${
                              pathname === doc.href
                                ? "bg-accent text-accent-foreground"
                                : ""
                            }`}
                          >
                            {doc.title}
                          </Button>
                        </Link>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </ScrollArea>
        </SidebarContent>
      </Sidebar>

  );
}
