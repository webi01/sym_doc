"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Zap, Layers, TerminalSquare, MessageSquarePlus, Users, ShieldCheck, Twitter, Github, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Prompt } from "@/types/prompt";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const router = useRouter();
  const [featured, setFeatured] = useState<Prompt[]>([]);
  const [community, setCommunity] = useState<Prompt[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    Promise.all([
      fetch("/api/prompts?tab=official&limit=4").then((r) => r.ok ? r.json() : { prompts: [] }),
      fetch("/api/prompts?tab=community&sort=newest&limit=4").then((r) => r.ok ? r.json() : { prompts: [] }),
    ]).then(([a, b]) => {
      setFeatured(a.prompts || []);
      setCommunity(b.prompts || []);
    });
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/discover?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <main className="min-h-screen bg-background text-foreground w-full font-sans overflow-x-hidden transition-colors duration-300">
      
      {/* 2. Hero Search Section (The "What can I help with?" equivalent) */}
      <section className="pt-[25vh] pb-[15vh] px-6 flex flex-col items-center justify-center text-center">
        <h1 className="text-4xl sm:text-5xl md:text-[56px] font-bold tracking-tight mb-10 text-foreground">
          What are you engineering today?
        </h1>
        
        <form onSubmit={handleSearchSubmit} className="w-full max-w-3xl relative mb-8 group">
          <div className="relative bg-card border-2 border-border focus-within:border-accent rounded-full p-2 flex items-center transition-all duration-300 brutal-shadow">
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search registry or describe an agent to build..." 
              className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent h-12 sm:h-14 text-lg px-6 w-full text-foreground placeholder:text-muted-foreground/60 shadow-none font-medium"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 rounded-full bg-accent text-accent-foreground hover:bg-accent/90 transition-transform"
            >
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-muted-foreground">
          <Link href="/chat" className="px-5 py-2 rounded-full border border-border bg-card hover:bg-foreground/5 hover:text-foreground transition-colors flex items-center gap-2">
            <Zap className="w-4 h-4" /> New System Prompt
          </Link>
          <Link href="/discover?category=coding-agent" className="px-5 py-2 rounded-full border border-border bg-card hover:bg-foreground/5 hover:text-foreground transition-colors flex items-center gap-2">
            <TerminalSquare className="w-4 h-4" /> Coding Agents
          </Link>
          <Link href="/discover?category=data-agent" className="px-5 py-2 rounded-full border border-border bg-card hover:bg-foreground/5 hover:text-foreground transition-colors flex items-center gap-2">
            <Layers className="w-4 h-4" /> Data Analysts
          </Link>
        </div>
      </section>

      {/* 3. The OpenAI-style Asymmetric Bento Grid (Featured) */}
      <section className="py-16 px-6 max-w-[1400px] mx-auto">
        {featured.length >= 3 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[600px]">
            
            {/* Massive Left Card */}
            <Link 
              href={`/prompt/${featured[0].id}`}
              className="lg:col-span-8 group relative rounded-3xl overflow-hidden bg-card border border-border flex flex-col h-full min-h-[400px]"
            >
              {/* Abstract generative background placeholder */}
              <div className="absolute inset-0 opacity-20 dark:opacity-40 group-hover:opacity-30 dark:group-hover:opacity-60 transition-opacity duration-700 bg-gradient-to-br from-indigo-600/30 via-purple-600/30 to-pink-600/30" />
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay dark:opacity-20" />
              
              <div className="relative z-10 p-8 sm:p-12 flex flex-col justify-end h-full mt-auto">
                <span className="text-muted-foreground font-semibold text-sm mb-4 tracking-wide uppercase">
                  Official Prompt
                </span>
                <h3 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 text-foreground">
                  {featured[0].title}
                </h3>
                <p className="text-xl text-muted-foreground font-medium max-w-2xl line-clamp-2 mb-6">
                  {featured[0].description}
                </p>
                <div className="flex items-center text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                  Read prompt <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>

            {/* Right Stacked Cards */}
            <div className="lg:col-span-4 flex flex-col gap-6 h-full">
              {featured.slice(1, 3).map((prompt, idx) => (
                <Link 
                  key={prompt.id}
                  href={`/prompt/${prompt.id}`}
                  className="flex-1 group relative rounded-3xl overflow-hidden bg-card border border-border flex flex-col justify-end p-8"
                >
                  <div className={`absolute inset-0 opacity-20 dark:opacity-40 group-hover:opacity-30 dark:group-hover:opacity-60 transition-opacity duration-700 bg-gradient-to-br ${idx === 0 ? 'from-emerald-600/30 to-teal-900/30' : 'from-orange-600/30 to-red-900/30'}`} />
                  
                  <div className="relative z-10">
                    <h4 className="text-2xl font-bold tracking-tight mb-3 text-foreground line-clamp-2">
                      {prompt.title}
                    </h4>
                    <p className="text-muted-foreground text-sm font-medium line-clamp-2 mb-4">
                      {prompt.description}
                    </p>
                    <div className="flex items-center text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-wider">
                      {prompt.category.replace("-", " ")} <ArrowRight className="w-3.5 h-3.5 ml-2" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-border rounded-3xl text-muted-foreground font-medium bg-card/50">
            No official system prompts available.
          </div>
        )}
      </section>

      {/* 4. Recent News / Updates (Horizontal List) */}
      <section className="py-24 px-6 max-w-[1400px] mx-auto">
        <div className="flex items-end justify-between mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Recent deployments</h2>
          <Link href="/discover?tab=community" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
            View registry
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {community.length > 0 ? community.map((prompt) => (
            <Link key={prompt.id} href={`/prompt/${prompt.id}`} className="group flex gap-6 items-start">
              {/* Abstract Square Thumbnail */}
              <div className="w-32 h-32 shrink-0 rounded-2xl bg-card border border-border relative overflow-hidden">
                 <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-foreground/10 transition-transform duration-700" />
                 <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl opacity-20 group-hover:opacity-40 transition-opacity font-bold">S/</span>
                 </div>
              </div>
              <div className="flex flex-col justify-center py-2">
                <h3 className="font-bold text-xl tracking-tight mb-3 leading-tight group-hover:underline underline-offset-4 decoration-foreground/30 text-foreground">{prompt.title}</h3>
                <p className="text-sm text-muted-foreground font-medium mb-4 line-clamp-2 leading-relaxed">{prompt.description}</p>
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground/70">
                  <span className="uppercase tracking-wider">{prompt.authorName}</span>
                  <span>•</span>
                  <span>{prompt.likes} LIKES</span>
                </div>
              </div>
            </Link>
          )) : (
             <div className="col-span-1 md:col-span-2 text-center py-12 text-muted-foreground font-medium border-2 border-dashed border-border rounded-3xl bg-card/50">No community updates available yet.</div>
          )}
        </div>
      </section>

      {/* 5. Image/Feature Cards (The "Stories" section) */}
      <section className="py-24 px-6 max-w-[1400px] mx-auto border-t border-border">
        <div className="flex items-end justify-between mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Platform capabilities</h2>
          <Link href="/about" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
            View all
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="group cursor-pointer">
            <div className="aspect-[4/3] w-full rounded-3xl bg-card border border-border mb-6 overflow-hidden relative flex items-center justify-center">
               <div className="absolute inset-0 bg-gradient-to-t from-blue-900/10 dark:from-blue-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
               <MessageSquarePlus className="w-16 h-16 text-muted-foreground/30 group-hover:text-blue-500 transition-colors duration-500" />
            </div>
            <h3 className="font-bold text-xl mb-3 group-hover:underline underline-offset-4 decoration-foreground/30 text-foreground">Live AI Refinement</h3>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Chat directly with an AI assistant to iteratively build and harden your system prompts in real-time.</p>
          </div>
          
          <div className="group cursor-pointer">
            <div className="aspect-[4/3] w-full rounded-3xl bg-card border border-border mb-6 overflow-hidden relative flex items-center justify-center">
               <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/10 dark:from-emerald-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
               <Users className="w-16 h-16 text-muted-foreground/30 group-hover:text-emerald-500 transition-colors duration-500" />
            </div>
            <h3 className="font-bold text-xl mb-3 group-hover:underline underline-offset-4 decoration-foreground/30 text-foreground">Team Workspaces</h3>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Organize prompts into scoped nodes. Collaborate with engineering teams and sync prompts across your org.</p>
          </div>

          <div className="group cursor-pointer">
            <div className="aspect-[4/3] w-full rounded-3xl bg-card border border-border mb-6 overflow-hidden relative flex items-center justify-center">
               <div className="absolute inset-0 bg-gradient-to-t from-purple-900/10 dark:from-purple-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
               <ShieldCheck className="w-16 h-16 text-muted-foreground/30 group-hover:text-purple-500 transition-colors duration-500" />
            </div>
            <h3 className="font-bold text-xl mb-3 group-hover:underline underline-offset-4 decoration-foreground/30 text-foreground">BYOK Security</h3>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">Bring Your Own Key execution. Use Anthropic, OpenAI, or Gemini without routing your API traffic through third parties.</p>
          </div>
        </div>
      </section>

      {/* 6. Massive Bottom CTA Block */}
      <section className="py-32 px-6 max-w-[1400px] mx-auto border-t border-border">
        <div className="rounded-[40px] bg-card border border-border p-16 md:p-24 text-center flex flex-col items-center justify-center overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/[0.02] to-transparent pointer-events-none" />
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-10 relative z-10 text-foreground">
            Get started with Symdoc Studio
          </h2>
          <Link href="/chat" className="relative z-10">
            <button className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-bold text-lg h-14 px-10 flex items-center gap-2 duration-300">
              Try Studio ↗
            </button>
          </Link>
        </div>
      </section>

      {/* 7. Dense Editorial Footer */}
      <footer className="bg-background py-20 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-x-8 gap-y-12">
          
          <div className="col-span-2 md:col-span-1 flex flex-col gap-6">
            <div className="font-sans font-bold text-xl tracking-tight flex items-center gap-2 text-foreground">
              <div className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center text-background font-black text-[10px]">
                S
              </div>
              Symdoc
            </div>
            <div className="flex gap-4">
              <Link href="#" aria-label="Twitter">
                <div className="w-8 h-8 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors cursor-pointer flex items-center justify-center">
                  <Twitter className="w-4 h-4 text-foreground" />
                </div>
              </Link>
              <Link href="#" aria-label="GitHub">
                <div className="w-8 h-8 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors cursor-pointer flex items-center justify-center">
                  <Github className="w-4 h-4 text-foreground" />
                </div>
              </Link>
              <Link href="#" aria-label="Website">
                <div className="w-8 h-8 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors cursor-pointer flex items-center justify-center">
                  <Globe className="w-4 h-4 text-foreground" />
                </div>
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-foreground text-sm mb-2">Platform</h4>
            <Link href="/chat" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Studio</Link>
            <Link href="/discover" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Registry</Link>
            <Link href="/teams" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Enterprise</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-foreground text-sm mb-2">Resources</h4>
            <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Documentation</Link>
            <Link href="/support" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Support</Link>
            <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">About Us</Link>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 mt-20 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground font-medium gap-4">
          <p>Symdoc © {new Date().getFullYear()} — System Build 0.1.0-alpha</p>
          <div className="flex gap-6">
            <span className="hover:text-foreground transition-colors cursor-pointer">United States (English)</span>
          </div>
        </div>
      </footer>

    </main>
  );
}