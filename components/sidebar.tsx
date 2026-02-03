'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search } from 'lucide-react';

interface DocItem {
  title: string;
  href: string;
  category: string;
}

export function Sidebar() {
  const pathname = usePathname();
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['safety', 'formatting', 'roles'])
  );

  useEffect(() => {
    // Dynamically load documentation structure
    const loadDocs = async () => {
      try {
        const response = await fetch('/api/docs');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setDocs(data);
      } catch (error) {
        console.error('[v0] Failed to load docs:', error);
        // Fallback data
        const fallbackDocs = [
          { title: 'Content Filter Guard', href: '/docs/safety/content-filter', category: 'safety' },
          { title: 'Jailbreak Defense System', href: '/docs/safety/jailbreak-guard', category: 'safety' },
          { title: 'Strict JSON Output Enforcer', href: '/docs/formatting/json-strict', category: 'formatting' },
          { title: 'Markdown Format Enforcer', href: '/docs/formatting/markdown-strict', category: 'formatting' },
          { title: 'Expert Coding Assistant', href: '/docs/roles/coding-assistant', category: 'roles' },
          { title: 'Code Review Expert', href: '/docs/roles/technical-reviewer', category: 'roles' },
        ];
        setDocs(fallbackDocs);
      }
    };
    loadDocs();
  }, []);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const groupedDocs = docs.reduce(
    (acc, doc) => {
      const category = doc.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(doc);
      return acc;
    },
    {} as Record<string, DocItem[]>
  );

  const filteredDocs = searchQuery.length > 0
    ? docs.filter(
        (doc) =>
          doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  const displayDocs = filteredDocs || groupedDocs;

  return (
    <aside className="w-64 border-r border-border bg-card h-screen flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="mb-4">
          <Link href={"/"}><h1 className="text-lg font-bold text-accent mb-2">SYMDOC</h1></Link>
          <p className="text-xs text-muted-foreground">System Message Library</p>
        </div>
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-sm bg-background border-border"
          />
        </div>
      </div>

      <div className="border-t border-border p-4 space-y-2">
        <Link
          href="/support"
          className={`block px-3 py-2 text-xs rounded-none border transition-colors font-mono ${
            pathname === '/support'
              ? 'bg-accent text-accent-foreground border-accent'
              : 'border-transparent text-foreground hover:bg-secondary hover:border-border'
          }`}
        >
          support
        </Link>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {searchQuery.length > 0 ? (
            // Search results view
            <div className="space-y-2">
              {(filteredDocs as DocItem[]).length > 0 ? (
                (filteredDocs as DocItem[]).map((doc) => (
                  <Link
                    key={doc.href}
                    href={doc.href}
                    className={`block px-3 py-2 text-xs rounded-none border transition-colors ${
                      pathname === doc.href
                        ? 'bg-accent text-accent-foreground border-accent'
                        : 'border-transparent text-foreground hover:bg-secondary hover:border-border'
                    }`}
                  >
                    <span className="font-mono">{doc.title}</span>
                  </Link>
                ))
              ) : (
                <p className="text-xs text-muted-foreground p-2 font-mono">No results found</p>
              )}
            </div>
          ) : (
            // Category tree view
            Object.entries(groupedDocs).map(([category, items]) => (
              <div key={category}>
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full text-left px-2 py-1.5 text-xs font-bold text-accent hover:bg-secondary rounded-none border border-transparent hover:border-border flex items-center justify-between transition-colors font-mono"
                  title={`Toggle ${category} category`}
                >
                  <span>/{category}</span>
                  <span className="text-muted-foreground select-none">
                    {expandedCategories.has(category) ? '−' : '+'}
                  </span>
                </button>
                {expandedCategories.has(category) && (
                  <div className="ml-2 border-l border-border space-y-1 mt-1 pl-2">
                    {items.map((doc) => (
                      <Link
                        key={doc.href}
                        href={doc.href}
                        className={`block px-2 py-1.5 text-xs rounded-none border transition-colors font-mono ${
                          pathname === doc.href
                            ? 'bg-accent text-accent-foreground border-accent'
                            : 'border-transparent text-foreground hover:bg-secondary hover:border-border'
                        }`}
                      >
                        {doc.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
