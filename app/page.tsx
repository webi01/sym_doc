import { BrandMark } from "@/components/BrandMark";
import Link from "next/link";
import { ArrowRight, TerminalSquare, Heart, Star, TrendingUp, Database, History, KeyRound, FlaskConical } from "lucide-react";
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
          <span>System prompt library and studio</span>
        </div>
        
        <h1 className="text-5xl sm:text-6xl md:text-[80px] leading-[1.05] tracking-tighter font-bold mb-4 text-foreground animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150">
          Write system prompts <br className="hidden md:block" />
          you can actually test.
        </h1>
        
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          Start from a proven prompt or describe your agent. Refine it with AI, chat with it to see how it behaves, then copy it into your app.
        </p>
        
        <HomeSearch />
      </section>

      {/* 2. Featured prompts */}
      <section className="py-24 px-6 max-w-[1200px] mx-auto z-10 relative">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Official prompts</h2>
            <p className="text-muted-foreground font-medium text-base">Curated starting points for common agents.</p>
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
                    <span className="flex items-center gap-1.5"><Heart className="w-3 h-3" /> {featured[0].likes.toLocaleString()}</span>
                    <span>{featured[0].copyCount.toLocaleString()} copies</span>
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
                    <BrandMark decorative className="size-6" />
                    <span className="text-sm font-semibold text-foreground">SYMDOC</span>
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
                        {prompt.copyCount.toLocaleString()} copies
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
                      <BrandMark decorative className="size-5" />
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
              <p>No official prompts yet.</p>
            </div>
          </div>
        )}
      </section>

      {/* 3. Trending & Categories (Horizontal Scroll) */}
      <section className="py-20 border-y border-border/30 bg-muted/20 relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="w-4 h-4 text-foreground/60" />
            <h2 className="text-xl font-bold tracking-tight text-foreground">Popular with the community</h2>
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
                    {prompt.copyCount} copies
                  </div>
                </div>
                <h3 className="font-bold text-base tracking-tight mb-2 text-foreground line-clamp-1">{prompt.title}</h3>
                <p className="text-sm text-muted-foreground font-medium line-clamp-2 mt-auto">{prompt.description}</p>
              </Link>
            )) : (
              <div className="w-full flex items-center justify-center py-12 text-muted-foreground text-sm font-medium">No community prompts yet.</div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Platform Capabilities (Technical & Polished) */}
      <section className="py-24 px-6 max-w-[1200px] mx-auto">
        <div className="max-w-2xl mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4 text-foreground">
            One loop: write, test, ship.
          </h2>
          <p className="text-base text-muted-foreground font-medium leading-relaxed">
            Everything here is for getting one system prompt right.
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
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Refine and test</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Ask the assistant to improve your prompt, then switch to Test and talk to an AI running it.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-2xl p-6 bg-card border border-border/60 hover:border-foreground/30 transition-colors">
            {/* Minimalist Diagram */}
            <div className="w-full h-32 mb-6 rounded-xl border border-border bg-muted/30 flex flex-col p-4 relative overflow-hidden">
               <div className="flex items-center justify-center h-full opacity-50">
                 <History className="w-16 h-16 text-muted-foreground stroke-1" />
               </div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Diff and undo</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              See what an AI edit changed, undo it, or restore an earlier version from your session.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-2xl p-6 bg-card border border-border/60 hover:border-foreground/30 transition-colors">
             {/* Minimalist Diagram */}
             <div className="w-full h-32 mb-6 rounded-xl border border-border bg-muted/30 flex flex-col p-4 relative overflow-hidden items-center justify-center">
               <div className="flex items-center gap-3 opacity-50">
                 <div className="w-8 h-8 rounded-lg border border-foreground/30 flex items-center justify-center"><KeyRound className="w-3 h-3" /></div>
                 <ArrowRight className="w-4 h-4 text-foreground/30" />
                 <div className="w-8 h-8 rounded-lg border border-foreground/30 flex items-center justify-center"><Database className="w-3 h-3" /></div>
               </div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-2 text-foreground">Use your own key</h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Add a Gemini, OpenAI, or Anthropic key in Settings to run on your own account and choose the model.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Community Ecosystem (List View) */}
      <section className="py-24 px-6 max-w-[1000px] mx-auto border-t border-border/30">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">New from the community</h2>
            <p className="text-muted-foreground font-medium text-sm">The latest published prompts.</p>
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
                    <span className="hidden sm:block text-muted-foreground/50">{new Date(prompt.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-[11px] font-mono font-medium text-muted-foreground/70">
                <span className="hidden sm:inline-flex items-center gap-1.5">{prompt.copyCount.toLocaleString()} copies</span>
                <span className="hidden sm:inline-flex items-center gap-1.5"><Heart className="w-3.5 h-3.5" /> {prompt.likes}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 transform duration-300">
                  <ArrowRight className="w-4 h-4 text-foreground/50" />
                </span>
              </div>
            </Link>
          )) : (
            <div className="text-center py-10 text-muted-foreground text-sm font-medium border border-dashed border-border/50 rounded-xl">
              No community prompts yet.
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
              Have an agent in mind?
            </h2>
            <p className="text-base text-primary-foreground/70 font-medium mb-8">
              Open the Studio and describe it. You can try it without an account.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link href="/chat">
                <Button className="rounded-lg bg-primary-foreground text-primary hover:bg-primary-foreground/90 h-10 px-6 text-sm font-bold w-full sm:w-auto shadow-none">
                  Open Studio
                </Button>
              </Link>
              <Link href="/discover">
                <Button variant="outline" className="rounded-lg border-primary-foreground/20 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 h-10 px-6 text-sm font-bold w-full sm:w-auto shadow-none">
                  Browse prompts
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Refined Footer */}
      <footer className="bg-background pt-20 pb-10 border-t border-border/40">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12 mb-16">
          
          <div className="col-span-2 flex flex-col justify-between h-full">
            <div>
              <Link href="/" className="font-sans font-bold text-base tracking-tight flex items-center gap-2 text-foreground mb-4 inline-flex">
                <BrandMark decorative className="size-5" />
                Symdoc
              </Link>
              <p className="text-xs text-muted-foreground font-medium max-w-xs leading-relaxed">
                A library and studio for AI system prompts.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Product</h4>
            <Link href="/chat" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Studio</Link>
            <Link href="/discover" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Registry</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-bold text-foreground text-xs tracking-tight mb-1 uppercase text-muted-foreground">Resources</h4>
            <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="/support" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Help Center</Link>
          </div>

        </div>

        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground font-medium pt-6 border-t border-border/40">
          <p>© {new Date().getFullYear()} Symdoc</p>
        </div>
      </footer>

    </main>
  );
}
