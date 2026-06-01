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
    <main className="min-h-screen bg-background text-foreground w-full font-mono selection:bg-accent selection:text-black overflow-hidden">
      
      {/* Brutalist Hero Section */}
      <section className="relative w-full border-b-2 border-foreground bg-dots pt-24 pb-0 flex flex-col">
        <div className="flex-1 w-full flex flex-col items-center justify-center px-6 md:px-12 pt-12 pb-24 z-10">
          
          <div className="w-full max-w-7xl mx-auto flex flex-col gap-6">
            <div className="self-start inline-flex items-center px-4 py-2 bg-foreground text-background font-bold text-xs uppercase tracking-widest brutal-shadow-border mb-4">
              <TerminalSquare className="w-4 h-4 mr-2" />
              Build 0.1.0 // Auth: Ready
            </div>
            
            <h1 className="text-6xl sm:text-7xl md:text-9xl font-sans font-black uppercase tracking-tighter leading-[0.85] text-foreground mix-blend-difference z-20 break-words">
              SYSTEM
              <br />
              PROMPT
            </h1>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mt-4">
              <h2 className="text-4xl sm:text-5xl md:text-7xl font-sans font-black uppercase tracking-tighter text-transparent -webkit-text-stroke text-stroke leading-none">
                LIBRARY <br className="hidden md:block" />& STUDIO
              </h2>
              
              <p className="text-base md:text-lg max-w-md border-l-4 border-accent pl-4 font-mono leading-relaxed bg-background/80 backdrop-blur p-4 border-2 border-foreground brutal-shadow-sm">
                Generate, refine, and publish high-quality system prompts for AI agents.
                Create with AI assistance, iterate in real-time, and share your best work with the community.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link href="/chat">
                <Button className="rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-hover transition-all font-sans font-bold text-lg h-14 px-8 uppercase tracking-wide">
                  Open Studio <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/discover">
                <Button
                  variant="outline"
                  className="rounded-none border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background brutal-shadow-hover transition-all font-sans font-bold text-lg h-14 px-8 uppercase tracking-wide"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Database
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Marquee section */}
        <div className="w-full border-t-2 border-foreground bg-foreground text-background overflow-hidden py-3 flex">
          <div className="animate-marquee whitespace-nowrap font-sans font-bold uppercase tracking-widest text-sm flex gap-8 items-center">
            <span>{`/// ENGINEERING PROTOCOLS`}</span>
            <span className="text-accent">•</span>
            <span>AI AGENT INSTRUCTIONS</span>
            <span className="text-accent">•</span>
            <span>SYSTEM CONTEXT</span>
            <span className="text-accent">•</span>
            <span>PRODUCTION DEPLOYMENT</span>
            <span className="text-accent">•</span>
            <span>{`/// ENGINEERING PROTOCOLS`}</span>
            <span className="text-accent">•</span>
            <span>AI AGENT INSTRUCTIONS</span>
            <span className="text-accent">•</span>
            <span>SYSTEM CONTEXT</span>
            <span className="text-accent">•</span>
            <span>PRODUCTION DEPLOYMENT</span>
            <span className="text-accent">•</span>
          </div>
        </div>
      </section>

      {/* Grid Layout */}
      <section className="relative w-full border-b-2 border-foreground bg-background">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y-2 md:divide-y-0 md:divide-x-2 divide-foreground border-b-2 border-foreground w-full">
          {/* Header column */}
          <div className="p-8 md:p-12 flex flex-col justify-center bg-dots">
            <h2 className="text-5xl font-sans font-black uppercase tracking-tighter leading-none mb-4">
              CORE
              <br />
              FUNCTIONS
            </h2>
            <p className="font-mono text-muted-foreground">Operational parameters for prompt generation and refinement.</p>
          </div>
          
          <div className="p-8 md:p-12 hover:bg-accent/10 transition-colors group">
            <div className="h-16 w-16 border-2 border-foreground bg-background flex items-center justify-center mb-8 group-hover:bg-accent group-hover:brutal-shadow transition-all">
              <Zap className="w-8 h-8 text-foreground group-hover:text-black" />
            </div>
            <h3 className="font-sans font-bold text-2xl uppercase tracking-tight mb-4 border-b-2 border-foreground pb-2 inline-block">
              Generate
            </h3>
            <p className="font-mono text-sm leading-relaxed text-muted-foreground">
              Describe your objective. Our AI interprets your parameters and outputs a structured, multi-shot system prompt tailored to your use case.
            </p>
          </div>

          <div className="p-8 md:p-12 hover:bg-accent/10 transition-colors group">
            <div className="h-16 w-16 border-2 border-foreground bg-background flex items-center justify-center mb-8 group-hover:bg-accent group-hover:brutal-shadow transition-all">
              <RefreshCw className="w-8 h-8 text-foreground group-hover:text-black" />
            </div>
            <h3 className="font-sans font-bold text-2xl uppercase tracking-tight mb-4 border-b-2 border-foreground pb-2 inline-block">
              Refine
            </h3>
            <p className="font-mono text-sm leading-relaxed text-muted-foreground">
              Execute live tests. Modify instructions in real-time through conversational iteration without breaking the agent&apos;s character protocol.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y-2 md:divide-y-0 md:divide-x-2 divide-foreground w-full">
           <div className="p-8 md:p-12 hover:bg-accent/10 transition-colors group">
            <div className="h-16 w-16 border-2 border-foreground bg-background flex items-center justify-center mb-8 group-hover:bg-accent group-hover:brutal-shadow transition-all">
              <Copy className="w-8 h-8 text-foreground group-hover:text-black" />
            </div>
            <h3 className="font-sans font-bold text-2xl uppercase tracking-tight mb-4 border-b-2 border-foreground pb-2 inline-block">
              Export
            </h3>
            <p className="font-mono text-sm leading-relaxed text-muted-foreground">
              Extract JSON or Markdown. Deploy directly to your codebase or API endpoints with zero formatting friction.
            </p>
          </div>
          
          <div className="col-span-1 md:col-span-2 p-8 md:p-12 bg-foreground text-background flex flex-col justify-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <TerminalSquare className="w-64 h-64" />
            </div>
            <h3 className="font-sans font-black text-4xl uppercase tracking-tight mb-4 z-10 text-accent">
              Community Database
            </h3>
            <p className="font-mono text-lg max-w-xl z-10 leading-relaxed text-background/80">
              Access the global registry of high-performance prompts. Fork, mutate, and deploy optimizations submitted by other engineers.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Prompts */}
      {featured.length > 0 && (
        <section className="relative w-full border-b-2 border-foreground py-24 bg-dots">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 border-b-4 border-foreground pb-4">
              <div>
                <h2 className="text-4xl md:text-6xl font-sans font-black uppercase tracking-tighter text-foreground leading-none">
                  Featured
                </h2>
                <h2 className="text-4xl md:text-6xl font-sans font-black uppercase tracking-tighter text-transparent -webkit-text-stroke text-stroke leading-none">
                  Protocols
                </h2>
              </div>
              <Link href="/discover?tab=official">
                <Button variant="outline" className="rounded-none border-2 border-foreground mt-6 md:mt-0 font-sans font-bold uppercase tracking-wider brutal-shadow-hover">
                  View Registry &rarr;
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.slice(0, 6).map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Community Prompts */}
      {community.length > 0 && (
        <section className="relative w-full border-b-2 border-foreground py-24 bg-background">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 border-b-4 border-foreground pb-4">
              <div>
                <h2 className="text-4xl md:text-6xl font-sans font-black uppercase tracking-tighter text-foreground leading-none">
                  Community
                </h2>
                <h2 className="text-4xl md:text-6xl font-sans font-black uppercase tracking-tighter text-transparent -webkit-text-stroke text-stroke leading-none">
                  Uploads
                </h2>
              </div>
              <Link href="/discover?tab=community">
                <Button variant="outline" className="rounded-none border-2 border-foreground mt-6 md:mt-0 font-sans font-bold uppercase tracking-wider brutal-shadow-hover">
                  Explore Network &rarr;
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {community.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="relative w-full py-32 bg-accent text-black border-b-2 border-foreground overflow-hidden">
        {/* Background typographic noise */}
        <div className="absolute inset-0 opacity-10 flex flex-wrap gap-2 items-center justify-center font-sans font-black text-8xl md:text-[12rem] leading-none pointer-events-none break-all overflow-hidden text-center mix-blend-overlay">
          INITIATE INITIATE INITIATE INITIATE INITIATE INITIATE
        </div>
        
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10 border-4 border-black bg-accent p-12 brutal-shadow">
          <h2 className="text-5xl md:text-7xl font-sans font-black uppercase tracking-tighter leading-none mb-6">
            Commence <br />
            Operations
          </h2>
          <p className="font-mono text-lg font-bold max-w-xl mx-auto mb-10 border-b-2 border-black pb-8">
            Access the studio interface to begin engineering your autonomous agent instructions.
          </p>
          <Link href="/chat">
            <Button className="rounded-none border-4 border-black bg-white text-black hover:bg-black hover:text-white brutal-shadow-hover transition-all font-sans font-black text-2xl h-20 px-12 uppercase tracking-widest w-full sm:w-auto">
              Initialize Studio
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12 border-t-2 border-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex flex-col gap-2">
            <div className="font-sans font-black text-2xl tracking-tighter text-accent">
              SYMDOC //
            </div>
            <p className="text-sm font-mono opacity-60">
              SYS_VER: 0.1.0-alpha • © {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex gap-8 font-mono text-sm uppercase tracking-widest">
            <Link href="/about" className="hover:text-accent transition-colors underline decoration-2 underline-offset-4">
              Docs
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors underline decoration-2 underline-offset-4">
              Source
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors underline decoration-2 underline-offset-4">
              Comms
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}