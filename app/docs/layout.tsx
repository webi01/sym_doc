"use client";

import React from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DocsSidebar } from "@/components/doc-sidebar";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex h-[calc(100dvh-64px)] bg-background w-full overflow-hidden">
        <DocsSidebar />
        <div className="flex-1 flex flex-col w-full h-full overflow-auto">
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
