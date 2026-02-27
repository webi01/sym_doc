"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap, RefreshCw, Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PromptCard } from "@/components/prompts/PromptCard";
import type { Prompt } from "@/types/prompt";

export default function Home() {
  const [featured, setFeatured] = useState<Prompt[]>([]);
  const [community, setCommunity] = useState<Prompt[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/prompts?tab=official&limit=6").then((r) => r.ok ? r.json() : { prompts: [] }),
      fetch("/api/prompts?tab=community&sort=popular&limit=3").then((r) => r.ok ? r.json() : { prompts: [] }),
    ]).then(([a, b]) => {
      setFeatured(a.prompts || []);
      setCommunity(b.prompts || []);
    });
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground w-full">
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-8 py-32 space-y-8">
          <div className="space-y-4">
            <div className="inline-block">
              <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
                {"<system_message />"}
              </code>
            </div>
            <h1 className="text-6xl font-bold font-mono text-foreground leading-tight">
              System Prompt
              <br />
              <span className="text-accent">Library & Studio</span>
            </h1>
            <p className="text-lg text-muted-foreground font-mono max-w-2xl leading-relaxed">
              Generate, refine, and publish high-quality system prompts for AI agents.
              Create with AI assistance, iterate in chat, and share with the community.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <Link href="/chat">
              <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono text-sm h-10">
                <span>Open Chat Studio</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/discover">
              <Button
                variant="outline"
                className="rounded-none border-border font-mono text-sm h-10 bg-transparent"
              >
                Browse Prompts
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-8 py-24">
          <h2 className="text-3xl font-bold font-mono mb-12 text-accent">
            # how it works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                1
              </div>
              <h3 className="font-bold font-mono text-lg text-foreground">
                Generate
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Describe what you're building. The AI helps you create a production-ready system prompt.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                2
              </div>
              <h3 className="font-bold font-mono text-lg text-foreground">
                Refine
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Edit the prompt directly in the chat. Test it with the AI to see how it responds.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                3
              </div>
              <h3 className="font-bold font-mono text-lg text-foreground">
                Copy & Share
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Copy the final prompt for your own use, or publish it to the community.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-24">
        <div className="max-w-7xl mx-auto px-8">
          <h2 className="text-3xl font-bold font-mono mb-12 text-accent">
            # features
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <Zap className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                AI-Powered Generation
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Describe your use case and get a tailored system prompt instantly.
              </p>
            </Card>

            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <RefreshCw className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                Live Refinement
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Edit and test prompts in real-time with the AI. See results instantly.
              </p>
            </Card>

            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <Copy className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                Community Library
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Discover prompts created by others. Publish your own for the community.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="border-b border-border py-24">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="text-3xl font-bold font-mono mb-8 text-accent">
              # featured prompts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.slice(0, 6).map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {community.length > 0 && (
        <section className="border-b border-border py-24">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="text-3xl font-bold font-mono mb-8 text-accent">
              # community highlights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {community.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-32 border-b border-border">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold font-mono text-foreground">
              Start building with{" "}
              <span className="text-accent">system prompts</span>
            </h2>
            <p className="text-muted-foreground font-mono max-w-2xl mx-auto text-lg">
              Open the Chat Studio to generate, refine, and perfect your system prompts.
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Link href="/chat">
                <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono h-10">
                  <Sparkles className="w-4 h-4 mr-2" />
                  <span>Open Chat Studio</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground font-mono">
            © 2026 SYMDOC — System Prompt Library & Studio
          </p>
          <div className="flex gap-6">
            <Link href="/about" className="text-xs font-mono text-muted-foreground hover:text-accent transition-colors">
              About
            </Link>
            <Link href="/support" className="text-xs font-mono text-muted-foreground hover:text-accent transition-colors">
              Support
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-muted-foreground hover:text-accent transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
