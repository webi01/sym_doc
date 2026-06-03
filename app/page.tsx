"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap, RefreshCw, Copy, TerminalSquare, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <main className="min-h-screen bg-background text-foreground w-full font-sans selection:bg-accent selection:text-accent-foreground overflow-hidden">
      
      {/* Brutalist Hero Section */}
      <section className="relative w-full border-b border-border bg-dots pt-14 pb-0 flex flex-col">
        <div className="flex-1 w-full flex flex-col items-center justify-center px-4 sm:px-6 md:px-12 pt-8 sm:pt-12 pb-16 sm:pb-24 z-10">

          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column (Content) */}
            <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-6">
              <div className="self-start inline-flex items-center px-3.5 py-1.5 sm:px-4 sm:py-2 bg-accent/10 text-accent font-sans font-semibold text-[11px] rounded-full brutal-shadow-sm mb-2 sm:mb-4">
                <TerminalSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                Build 0.1.0 // Auth: Ready
              </div>

              <h1 className="text-5xl sm:text-7xl md:text-8xl font-sans font-extrabold tracking-tight leading-[0.9] text-foreground z-20 wrap-break-word">
                SYSTEM
                <br />
                PROMPT
              </h1>

              <div className="flex flex-col gap-4 mt-2 sm:mt-4">
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-sans font-extrabold tracking-tight leading-none text-foreground">
                  LIBRARY & STUDIO
                </h2>

                <p className="text-sm md:text-base max-w-xl font-sans leading-relaxed text-muted-foreground bg-card/45 p-5 border border-border border-l-4 border-l-accent rounded-2xl">
                  Generate, refine, and publish high-quality system prompts for AI agents.
                  Create with AI assistance, iterate in real-time, and share your best work with the community.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 sm:mt-8">
                <Link href="/chat">
                  <Button className="rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-base h-12 sm:h-14 px-6 sm:px-8">
                    Open Studio <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/discover">
                  <Button
                    variant="outline"
                    className="rounded-xl border border-border bg-card text-foreground hover:bg-foreground/5 brutal-shadow-hover transition-all font-sans font-bold text-base h-12 sm:h-14 px-6 sm:px-8"
                  >
                    <Search className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Database
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column (High-fidelity Compiler Mockup) */}
            <div className="lg:col-span-5 w-full">
              <div className="w-full bg-card border border-border rounded-2xl brutal-shadow overflow-hidden">
                {/* Header bar */}
                <div className="bg-accent/10 border-b border-border px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <span className="text-[10px] font-sans font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full animate-pulse">
                    Live Session Active
                  </span>
                </div>

                {/* Code body */}
                <div className="p-5 font-mono text-xs text-foreground/80 space-y-4 leading-relaxed bg-background/50">
                  <div className="space-y-1">
                    <span className="text-accent font-bold"># Define Protocol Parameters</span>
                    <p className="text-foreground/50">1: <span className="text-foreground font-semibold">role:</span> <span className="text-green-500 font-bold">&quot;Expert Prompt Architect&quot;</span></p>
                    <p className="text-foreground/50">2: <span className="text-foreground font-semibold">objective:</span> <span className="text-green-500 font-bold">&quot;Code compilation sequence&quot;</span></p>
                    <p className="text-foreground/50">3: <span className="text-foreground font-semibold">constraints:</span> <span className="text-green-500 font-bold">&quot;Enforce strict JSON schemas&quot;</span></p>
                  </div>

                  <div className="space-y-1 border-t border-border pt-4">
                    <span className="text-accent font-bold"># System Prompt Snapshot</span>
                    <p className="text-foreground/50">4: <span className="text-amber-500">You are an expert prompt builder...</span></p>
                    <p className="text-foreground/50">5: <span className="text-amber-500">Your task is to refine and optimize...</span></p>
                    <p className="text-foreground/50">6: <span className="text-amber-500">Output the result clearly.</span></p>
                  </div>

                  <div className="border-t border-border pt-4 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="font-sans font-semibold text-muted-foreground">Tokens: 412 / 8,192</span>
                    </div>
                    <span className="font-sans font-bold text-accent">Compilation OK</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Marquee section */}
        <div className="w-full border-t border-border bg-card text-foreground overflow-hidden py-4 relative flex flex-row">
          {/* Fade overlays at screen edges to create the cylinder/circle loop effect */}
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-card to-transparent pointer-events-none z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-card to-transparent pointer-events-none z-10" />
          
          {/* Sliding text tracks */}
          <div className="flex flex-row w-full overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="animate-marquee flex-shrink-0 flex gap-8 items-center whitespace-nowrap font-sans font-bold uppercase tracking-wider text-xs pr-8"
                aria-hidden={i > 0 ? true : undefined}
              >
                <span>{`/// ENGINEERING PROTOCOLS`}</span>
                <span className="text-accent">•</span>
                <span>AI AGENT INSTRUCTIONS</span>
                <span className="text-accent">•</span>
                <span>SYSTEM CONTEXT</span>
                <span className="text-accent">•</span>
                <span>PRODUCTION DEPLOYMENT</span>
                <span className="text-accent">•</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Grid Layout */}
      <section className="relative w-full border-b border-border bg-background">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border border-b border-border w-full">
          {/* Header column */}
          <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center bg-dots">
            <h2 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight mb-2">
              CORE FUNCTIONS
            </h2>
            <p className="font-sans text-sm text-muted-foreground font-medium">Operational parameters for prompt generation and refinement.</p>
          </div>

          <div className="p-6 sm:p-8 md:p-12 hover:bg-foreground/5 transition-colors group">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-5 sm:mb-8 group-hover:text-accent brutal-shadow-sm transition-all">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-foreground" />
            </div>
            <h3 className="font-sans font-bold text-lg sm:text-xl tracking-tight mb-2 border-b border-border pb-2 inline-block">
              Generate
            </h3>
            <p className="font-sans text-sm leading-relaxed text-muted-foreground font-medium">
              Describe your objective. Our AI interprets your parameters and outputs a structured, multi-shot system prompt tailored to your use case.
            </p>
          </div>

          <div className="p-6 sm:p-8 md:p-12 hover:bg-foreground/5 transition-colors group">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-5 sm:mb-8 group-hover:text-accent brutal-shadow-sm transition-all">
              <RefreshCw className="w-6 h-6 sm:w-8 sm:h-8 text-foreground" />
            </div>
            <h3 className="font-sans font-bold text-lg sm:text-xl tracking-tight mb-2 border-b border-border pb-2 inline-block">
              Refine
            </h3>
            <p className="font-sans text-sm leading-relaxed text-muted-foreground font-medium">
              Live conversation sequence. Adjust instructions on-the-fly and deploy direct iterations without breaking the system profile.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border w-full">
          <div className="p-6 sm:p-8 md:p-12 hover:bg-foreground/5 transition-colors group">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-5 sm:mb-8 group-hover:text-accent brutal-shadow-sm transition-all">
              <Copy className="w-6 h-6 sm:w-8 sm:h-8 text-foreground" />
            </div>
            <h3 className="font-sans font-bold text-lg sm:text-xl tracking-tight mb-2 border-b border-border pb-2 inline-block">
              Export
            </h3>
            <p className="font-sans text-sm leading-relaxed text-muted-foreground font-medium">
              Extract JSON or Markdown. Deploy directly to your codebase or API endpoints with zero formatting friction.
            </p>
          </div>

          <div className="col-span-1 md:col-span-2 p-6 sm:p-8 md:p-12 bg-primary text-primary-foreground rounded-2xl flex flex-col justify-center relative overflow-hidden group border border-border brutal-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <TerminalSquare className="w-40 h-40 sm:w-64 sm:h-64" />
            </div>
            <h3 className="font-sans font-bold text-xl sm:text-3xl tracking-tight mb-2 z-10 text-primary-foreground">
              Community Database
            </h3>
            <p className="font-sans text-base max-w-xl z-10 leading-relaxed text-primary-foreground/80 font-medium">
              Access the global registry of high-performance prompts. Fork, mutate, and deploy optimizations submitted by other engineers.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Prompts */}
      {featured.length > 0 && (
        <section className="relative w-full border-b border-border py-12 sm:py-24 bg-dots">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-12 border-b border-border pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold tracking-tight text-foreground">
                  Featured Protocols
                </h2>
              </div>
              <Link href="/discover?tab=official" className="mt-4 sm:mt-0">
                <Button variant="outline" className="rounded-xl border border-border bg-card font-sans font-bold brutal-shadow-hover h-10 px-5">
                  View Registry &rarr;
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {featured.slice(0, 6).map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Community Prompts */}
      {community.length > 0 && (
        <section className="relative w-full border-b border-border py-12 sm:py-24 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-12 border-b border-border pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold tracking-tight text-foreground">
                  Community Uploads
                </h2>
              </div>
              <Link href="/discover?tab=community" className="mt-4 sm:mt-0">
                <Button variant="outline" className="rounded-xl border border-border bg-card font-sans font-bold brutal-shadow-hover h-10 px-5">
                  Explore Network &rarr;
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {community.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="relative w-full py-16 sm:py-32 bg-background border-b border-border overflow-hidden">
        <div className="absolute inset-0 opacity-[0.14] flex flex-wrap gap-2 items-center justify-center font-sans font-black text-6xl sm:text-8xl md:text-[12rem] leading-none pointer-events-none overflow-hidden text-center text-accent/30 tracking-widest uppercase">
          INITIATE INITIATE INITIATE INITIATE INITIATE INITIATE
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10 rounded-2xl border border-border bg-card p-6 sm:p-12 brutal-shadow">
          <h2 className="text-3xl sm:text-5xl font-sans font-bold tracking-tight mb-4 text-foreground">
            Commence Operations
          </h2>
          <p className="font-sans text-base sm:text-lg font-medium text-muted-foreground max-w-xl mx-auto mb-6 sm:mb-10 border-b border-border pb-6">
            Access the studio interface to begin engineering your autonomous agent instructions.
          </p>
          <Link href="/chat">
            <Button className="rounded-2xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-lg h-14 sm:h-16 px-8 sm:px-12 w-full sm:w-auto">
              Initialize Studio
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card py-8 sm:py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-8">
          <div className="flex flex-col gap-1 sm:gap-2">
            <div className="font-sans font-bold text-lg text-foreground">
              SYMDOC //
            </div>
            <p className="text-xs sm:text-sm font-sans font-medium text-muted-foreground">
              SYS_VER: 0.1.0-alpha • © {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex gap-6 sm:gap-8 font-sans font-semibold text-xs sm:text-sm text-muted-foreground">
            <Link href="/about" className="hover:text-accent transition-colors">
              Docs
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
              Source
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
              Comms
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}