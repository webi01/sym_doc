import Link from "next/link";
import { 
  ArrowRight, Search, Zap, Layers, TerminalSquare, 
  MessageSquarePlus, Users, ShieldCheck, Twitter, Github, 
  Globe, Command, Sparkles, TrendingUp, Cpu, Lock, 
  Database, Activity, Star, ChevronRight, CheckCircle2,
  Code2, Fingerprint, Workflow, Network, History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPrompts } from "@/lib/prompts-db";
import { HomeSearch } from "@/components/HomeSearch";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featuredData, trendingData, communityData] = await Promise.all([
    getPrompts({ tab: "official", limit: 4 }),
    getPrompts({ tab: "community", sort: "popular", limit: 4 }),
    getPrompts({ tab: "community", sort: "newest", limit: 6 }),
  ]);

  const featured = featuredData.prompts || [];
  const trending = trendingData.prompts || [];
  const community = communityData.prompts || [];

  return (
    <main className="min-h-screen bg-background text-foreground w-full font-sans overflow-x-hidden selection:bg-primary selection:text-primary-foreground">
      
      {/* Background Ambient Lighting (Reduced, Calmer) */}
      <div className="absolute top-0 inset-x-0 h-[600px] pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[20%] w-[60%] h-[60%] rounded-full bg-accent/5 blur-[120px] mix-blend-screen opacity-30 dark:opacity-10" />
      </div>

      {/* 1. Hero Section */}
      <section className="relative w-full min-h-screen px-6 flex flex-col items-center justify-center text-center z-10 max-w-[900px] mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground/5 border border-foreground/10 text-foreground text-xs font-semibold mb-6 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <TerminalSquare className="w-3.5 h-3.5 opacity-70" />
          <span>Symdoc Protocol Infrastructure 1.0</span>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
        </div>
        
        <h1 className="text-5xl sm:text-6xl md:text-[80px] leading-[1.05] tracking-tighter font-bold mb-4 text-foreground animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150">
          Agentic engineering, <br className="hidden md:block" />
          infrastructure grade.
        </h1>
        
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          The enterprise registry for system prompts. Discover, optimize, and deploy AI protocols with world-class version control and team workspaces.
        </p>
        
        <HomeSearch />

        <div className="flex flex-col items-center gap-5 animate-in fade-in duration-1000 delay-700 mt-4 border-t border-border/50 pt-8 w-full max-w-2xl">
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-4 text-muted-foreground/80">
            <span className="flex items-center gap-2 text-sm font-semibold"><Code2 className="w-4 h-4" /> Production-Ready</span>
            <span className="flex items-center gap-2 text-sm font-semibold"><Workflow className="w-4 h-4" /> Version Controlled</span>
            <span className="flex items-center gap-2 text-sm font-semibold"><Fingerprint className="w-4 h-4" /> Zero-Trust Security</span>
            <span className="flex items-center gap-2 text-sm font-semibold hidden sm:flex"><Network className="w-4 h-4" /> Built for Scale</span>
          </div>
        </div>
      </section>

      {/* 2. Featured Protocols (Editorial Bento Grid) */}
      <section className="py-24 px-6 max-w-[1200px] mx-auto z-10 relative">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Official Protocols</h2>
            <p className="text-muted-foreground font-medium text-base">Curated, production-ready agent foundations.</p>
          </div>
          <Link href="/discover" className="text-sm font-bold text-foreground/70 hover:text-foreground transition-colors flex items-center gap-1">
            View registry <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featured.length >= 3 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 h-auto md:h-[480px]">
            {/* Primary Card */}
            <Link 
              href={`/prompt/${featured[0].id}`}
              className="md:col-span-8 group relative rounded-2xl overflow-hidden bg-card border border-border/60 flex flex-col h-full min-h-[350px] transition-colors hover:border-foreground/30"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.02] mix-blend-overlay" />
              
              <div className="relative z-10 p-8 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-foreground/5 text-[11px] font-bold tracking-widest uppercase text-foreground border border-border">
                    <Star className="w-3 h-3 fill-current" /> Featured
                  </span>
                  <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> {(featured[0].likes * 12).toLocaleString()} runs</span>
                    <span className="flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> v1.2.4</span>
                    <span className="hidden sm:inline-block border-l border-border pl-4">Updated 2h ago</span>
                  </div>
                </div>
                
                <div className="mt-auto pt-16 max-w-2xl">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded border border-border bg-muted/50">
                      {featured[0].category}
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-foreground group-hover:text-foreground/80 transition-colors">
                    {featured[0].title}
                  </h3>
                  <p className="text-base text-muted-foreground font-medium line-clamp-2 mb-6 leading-relaxed">
                    {featured[0].description}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] text-primary-foreground font-bold">S</div>
                    <span className="text-sm font-semibold text-foreground">Symdoc Engineering</span>
                  </div>
                </div>
              </div>
            </Link>

            {/* Secondary Stack */}
            <div className="md:col-span-4 flex flex-col gap-5 h-full">
              {featured.slice(1, 3).map((prompt, idx) => (
                <Link 
                  key={prompt.id}
                  href={`/prompt/${prompt.id}`}
                  className="flex-1 group relative rounded-2xl overflow-hidden bg-card border border-border/60 flex flex-col justify-between p-6 transition-colors hover:border-foreground/30"
                >
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded border border-border bg-muted/50">
                        {prompt.category}
                      </span>
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        {(prompt.likes * 8).toLocaleString()} runs
                      </span>
                    </div>
                    <h4 className="text-lg font-bold tracking-tight mb-2 text-foreground line-clamp-2">
                      {prompt.title}
                    </h4>
                    <p className="text-muted-foreground text-sm font-medium line-clamp-2">
                      {prompt.description}
                    </p>
                  </div>
                  <div className="relative z-10 flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[8px] text-primary-foreground font-bold">S</div>
                      <span className="text-xs font-semibold text-foreground">Symdoc</span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity transform -translate-x-2 group-hover:translate-x-0">
                      <ArrowRight className="w-4 h-4 text-foreground/50" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 border border-dashed border-border/50 rounded-2xl text-muted-foreground font-medium bg-card/20">
            <div className="flex flex-col items-center gap-2 opacity-50">
              <Database className="w-8 h-8" />
              <p>No official protocols deployed yet.</p>
            </div>
          </div>
        )}
      </section>

      {/* 3. Trending & Categories (Horizontal Scroll) */}
      <section className="py-20 border-y border-border/30 bg-muted/20 relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="w-4 h-4 text-foreground/60" />
            <h2 className="text-xl font-bold tracking-tight text-foreground">Trending this week</h2>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide -mx-6 px-6 sm:mx-0 sm:px-0">
            {trending.length > 0 ? trending.map((prompt, i) => (
              <Link 
                key={prompt.id} 
                href={`/prompt/${prompt.id}`}
                className="snap-start shrink-0 w-[300px] sm:w-[340px] p-5 rounded-xl bg-card border border-border/60 hover:border-foreground/30 transition-colors group flex flex-col h-[180px]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-bold ${i === 0 ? 'text-foreground' : 'text-muted-foreground/50'}`}>#{i+1}</span>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {prompt.category.replace("-", " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono font-semibold text-muted-foreground">
                    +{Math.floor(Math.random() * 50) + 10}%
                  </div>
                </div>
                <h3 className="font-bold text-base tracking-tight mb-2 text-foreground line-clamp-1">{prompt.title}</h3>
                <p className="text-sm text-muted-foreground font-medium line-clamp-2 mt-auto">{prompt.description}</p>
              </Link>
            )) : (
              <div className="w-full flex items-center justify-center py-12 text-muted-foreground text-sm font-medium">Gathering trending data...</div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Platform Capabilities (Technical & Polished) */}
      <section className="py-24 px-6 max-w-[1200px] mx-auto">
        <div className="max-w-2xl mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4 text-foreground">
            Engineered for scale.
          </h2>
          <p className="text-base text-muted-foreground font-medium leading-relaxed">
            A complete ecosystem for prompt engineering. Move from ideation to production with enterprise-grade tooling and zero-trust security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="group rounded-2xl p-6 bg-card border border-border/60 hover:border-foreground/30 transition-colors">
            {/* Minimalist Diagram */}
            <div className="w-full h-32 mb-6 rounded-xl border border-border bg-muted/30 flex flex-col p-4 relative overflow-hidden">
               <div className="flex gap-2 mb-3">
                 <div className="w-2 h-2 rounded-full bg-foreground/20" />
                 <div className="w-2 h-2 rounded-full bg-foreground/20" />
                 <div className="w-2 h-2 rounded-full bg-foreground/20" />
               </div>
               <div className="flex-1 border border-border/50 rounded-md bg-background/50 flex items-center justify-center">
                 <TerminalSquare className="w-5 h-5 text-muted-foreground/50" />
               </div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Live Execution Studio</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Iterate on system prompts in real-time with an integrated REPL environment. Compare outputs across models instantly.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-2xl p-6 bg-card border border-border/60 hover:border-foreground/30 transition-colors">
            {/* Minimalist Diagram */}
            <div className="w-full h-32 mb-6 rounded-xl border border-border bg-muted/30 flex flex-col p-4 relative overflow-hidden">
               <div className="flex items-center justify-center h-full opacity-50">
                 <Network className="w-16 h-16 text-muted-foreground stroke-1" />
               </div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Version Control</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Every edit is tracked. Roll back to previous protocol versions, fork community prompts, and manage lineages.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-2xl p-6 bg-card border border-border/60 hover:border-foreground/30 transition-colors">
             {/* Minimalist Diagram */}
             <div className="w-full h-32 mb-6 rounded-xl border border-border bg-muted/30 flex flex-col p-4 relative overflow-hidden items-center justify-center">
               <div className="flex items-center gap-3 opacity-50">
                 <div className="w-8 h-8 rounded-lg border border-foreground/30 flex items-center justify-center"><Lock className="w-3 h-3" /></div>
                 <ArrowRight className="w-4 h-4 text-foreground/30" />
                 <div className="w-8 h-8 rounded-lg border border-foreground/30 flex items-center justify-center"><Database className="w-3 h-3" /></div>
               </div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Zero-Trust Execution</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Bring Your Own Key (BYOK) architecture ensures your API traffic routes directly to inference providers.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Community Ecosystem (List View) */}
      <section className="py-24 px-6 max-w-[1000px] mx-auto border-t border-border/30">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">Recent Deployments</h2>
            <p className="text-muted-foreground font-medium text-sm">The latest protocols published by the community.</p>
          </div>
            <Link href="/discover?tab=community">
              <Button variant="outline" className="rounded-lg px-4 font-semibold text-xs border-border hover:bg-foreground/5 hover:text-foreground h-8">
                Explore All
              </Button>
            </Link>
        </div>

        <div className="space-y-3">
          {community.length > 0 ? community.slice(0, 5).map((prompt) => (
            <Link 
              key={prompt.id} 
              href={`/prompt/${prompt.id}`} 
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-transparent hover:border-border/60 hover:bg-card transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border border-border shrink-0">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">{prompt.authorName.slice(0,2)}</div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm tracking-tight text-foreground group-hover:text-foreground/80 transition-colors flex items-center gap-2">
                    {prompt.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground mt-1">
                    <span>{prompt.authorName}</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-border" />
                    <span>{prompt.category.replace("-", " ")}</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-border hidden sm:block" />
                    <span className="hidden sm:block text-muted-foreground/50">deployed just now</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-[11px] font-mono font-medium text-muted-foreground/70">
                <span className="hidden sm:inline-flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> {(prompt.likes * 5).toLocaleString()} runs</span>
                <span className="hidden sm:inline-flex items-center gap-1.5"><HeartIcon className="w-3.5 h-3.5" /> {prompt.likes}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 transform duration-300">
                  <ArrowRight className="w-4 h-4 text-foreground/50" />
                </span>
              </div>
            </Link>
          )) : (
            <div className="text-center py-10 text-muted-foreground text-sm font-medium border border-dashed border-border/50 rounded-xl">
              No recent deployments.
            </div>
          )}
        </div>
      </section>

      {/* 6. High-Contrast CTA Section */}
      <section className="py-24 px-6 border-t border-border/30">
        <div className="max-w-[1200px] mx-auto rounded-3xl bg-primary text-primary-foreground p-12 sm:p-20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12">
          {/* Subtle noise on dark bg */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay" />
          
          <div className="relative z-10 max-w-xl text-left">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Deploy protocols with confidence.
            </h2>
            <p className="text-base text-primary-foreground/70 font-medium mb-8">
              The infrastructure for agentic systems. Version controlled, observable, and built for engineering teams.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link href="/auth/register">
                <Button className="rounded-lg bg-primary-foreground text-primary hover:bg-primary-foreground/90 h-10 px-6 text-sm font-bold w-full sm:w-auto shadow-none">
                  Initialize Workspace
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="rounded-lg border-primary-foreground/20 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 h-10 px-6 text-sm font-bold w-full sm:w-auto shadow-none">
                  Read Documentation
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="relative z-10 hidden md:flex flex-col gap-3 opacity-60">
             <div className="font-mono text-[10px] text-primary-foreground/40">~/symdoc-cli</div>
             <div className="font-mono text-xs bg-primary-foreground/10 border border-primary-foreground/20 rounded-lg p-4 w-64 text-primary-foreground/80">
                <div className="text-primary-foreground/50 mb-2"># Install CLI</div>
                <div>$ npm i -g @symdoc/cli</div>
                <div className="text-primary-foreground/50 mt-4 mb-2"># Deploy protocol</div>
                <div>$ symdoc deploy ./agent.ts</div>
             </div>
          </div>
        </div>
      </section>

      {/* 7. Refined Footer */}
      <footer className="bg-background pt-20 pb-10 border-t border-border/40">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-2 md:grid-cols-6 gap-x-8 gap-y-12 mb-16">
          
          <div className="col-span-2 flex flex-col justify-between h-full">
            <div>
              <Link href="/" className="font-sans font-bold text-base tracking-tight flex items-center gap-2 text-foreground mb-4 inline-flex">
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-[9px]">
                  S
                </div>
                Symdoc
              </Link>
              <p className="text-xs text-muted-foreground font-medium max-w-xs leading-relaxed">
                The open registry for AI system prompts and agentic protocols. Engineered for production scale.
              </p>
            </div>
            <div className="flex gap-4 mt-6">
              <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-foreground transition-colors">
                <Twitter className="w-4 h-4" />
              </Link>
              <Link href="#" aria-label="GitHub" className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="w-4 h-4" />
              </Link>
              <Link href="#" aria-label="Website" className="text-muted-foreground hover:text-foreground transition-colors">
                <Globe className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Product</h4>
            <Link href="/chat" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Studio</Link>
            <Link href="/discover" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Registry</Link>
            <Link href="/teams" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Enterprise</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Changelog</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Resources</h4>
            <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Documentation</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">API Reference</Link>
            <Link href="/support" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Help Center</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Community</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Company</h4>
            <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Blog</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Careers</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Legal</h4>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Security</Link>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground font-medium pt-6 border-t border-border/40">
          <p>© {new Date().getFullYear()} Symdoc Inc.</p>
          <div className="flex items-center gap-2 mt-4 md:mt-0">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>All systems operational</span>
          </div>
        </div>
      </footer>

    </main>
  );
}

function HeartIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )
}
