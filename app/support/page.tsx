"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Shield, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AboutSupportSection } from "@/components/about/AboutSupportSection";

export default function SupportPage() {
  return (
    <div className="flex-1 overflow-auto bg-background py-8 sm:py-16 max-w-4xl mx-auto px-4 sm:px-6">
      <main className="space-y-12">
        {/* Header */}
        <div>
          <div className="mb-4">
            <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
              /support
            </code>
          </div>
          <h1 className="text-4xl font-bold font-mono text-foreground mb-4 leading-tight flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-accent" />
            Help & Support
          </h1>
          <p className="text-muted-foreground font-mono text-sm max-w-xl">
            Have questions about SYMDOC? We&apos;ve got answers. Browse our FAQ or get in touch with the core development team.
          </p>
        </div>

        {/* Quick Links cards */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/chat">
            <div className="p-5 border border-border bg-card hover:border-accent/40 transition-colors cursor-pointer group">
              <MessageSquare className="w-6 h-6 text-accent mb-3" />
              <h3 className="font-bold font-mono text-sm group-hover:text-accent transition-colors mb-1">
                Refine in Chat Studio
              </h3>
              <p className="text-xs text-muted-foreground font-mono">
                Start chatting with the AI right away to prototype, test, and improve your prompts.
              </p>
            </div>
          </Link>

          <Link href="/discover">
            <div className="p-5 border border-border bg-card hover:border-accent/40 transition-colors cursor-pointer group">
              <Shield className="w-6 h-6 text-accent mb-3" />
              <h3 className="font-bold font-mono text-sm group-hover:text-accent transition-colors mb-1">
                Explore Core Library
              </h3>
              <p className="text-xs text-muted-foreground font-mono">
                Discover security guards, strict JSON formatters, coding expert personas, and more.
              </p>
            </div>
          </Link>
        </div>

        {/* FAQ and Contact section */}
        <div className="border-t border-border pt-6">
          <AboutSupportSection />
        </div>

        {/* Footer actions */}
        <div className="pt-6 border-t border-border flex justify-start">
          <Link href="/">
            <Button variant="outline" className="font-mono rounded-none text-xs h-9">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
