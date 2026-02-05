"use client";

import React from "react";

import { DocsSidebar } from "@/components/doc-sidebar";


export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background w-full">
      <div className="max-w-1/2">
        <DocsSidebar />
      </div>
      <div className="flex-1 flex flex-col w-full h-full py-12 ">
        {children}
      </div>
    </div>
  );
}
