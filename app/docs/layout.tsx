import React from "react"
import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <nav className="border-b border-border p-4 flex items-center justify-between">
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="outline" className="rounded-none border-border bg-transparent text-xs font-mono h-8">
                login
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-accent text-accent-foreground rounded-none text-xs font-mono h-8">
                signup
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </nav>
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
