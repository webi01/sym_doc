import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Shield,
  Zap,
  Users,
  GitBranch,
  Lock,
  Globe,
  ChevronRight,
} from "lucide-react";
import { AboutSupportSection } from "@/components/about/AboutSupportSection";

const features = [
  {
    icon: Shield,
    title: "Hardened by default",
    description:
      "Every protocol ships with injection resistance and adversarial guardrails baked in — not bolted on.",
  },
  {
    icon: GitBranch,
    title: "Version controlled",
    description:
      "Track every iteration of your system prompts. Roll back, diff, and audit changes across your team.",
  },
  {
    icon: Users,
    title: "Team workspaces",
    description:
      "Scope prompts to your org. Collaborate with engineering teams and sync protocols across nodes.",
  },
  {
    icon: Lock,
    title: "BYOK execution",
    description:
      "Bring your own API key. Anthropic, OpenAI, or Gemini — your traffic never routes through us.",
  },
  {
    icon: Zap,
    title: "Live refinement",
    description:
      "Chat directly with AI to iterate on prompts in real time. Changes sync instantly to the right panel.",
  },
  {
    icon: Globe,
    title: "Global registry",
    description:
      "Discover and fork community-optimized protocols. Publish your own for the ecosystem to build on.",
  },
];

const steps = [
  {
    n: "01",
    title: "Browse",
    body: "Explore the registry or open Chat Studio to start from scratch.",
  },
  {
    n: "02",
    title: "Refine",
    body: "Use AI-assisted chat to improve, harden, and restructure your system prompt.",
  },
  {
    n: "03",
    title: "Deploy",
    body: "Export to JSON, OpenAI, or Anthropic format. Ship directly into your architecture.",
  },
];

export default function About() {
  return (
    <div className="flex-1 bg-background text-foreground">

      {/* Hero */}
      <section className="border-b border-border/40 bg-dots">
        <div className="max-w-300 mx-auto px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground/5 border border-foreground/10 text-xs font-semibold text-muted-foreground mb-6">
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            About Symdoc
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tighter text-foreground mb-6 leading-[1.05] max-w-3xl">
            Infrastructure for agentic systems.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-medium leading-relaxed max-w-2xl mb-10">
            Symdoc is an enterprise registry for system prompts — built for engineering teams who care about AI behavior being constrained, observable, and production-ready.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/discover">
              <Button className="h-11 px-6 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-bold text-sm shadow-none">
                Browse registry <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="h-11 px-6 rounded-lg border-border font-bold text-sm shadow-none hover:bg-foreground/5">
                Open Studio
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="border-b border-border/40">
        <div className="max-w-300 mx-auto px-6 py-20 sm:py-24">
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Everything you need
            </h2>
            <p className="text-muted-foreground font-medium">
              The full stack for prompt engineering at scale.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border/40">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-background p-8 group hover:bg-foreground/2 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-foreground/5 border border-border flex items-center justify-center mb-5 group-hover:border-accent/30 transition-colors">
                  <f.icon className="w-5 h-5 text-foreground/60 group-hover:text-accent transition-colors" />
                </div>
                <h3 className="font-bold text-foreground mb-2 tracking-tight">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border/40">
        <div className="max-w-300 mx-auto px-6 py-20 sm:py-24">
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              How it works
            </h2>
            <p className="text-muted-foreground font-medium">
              From idea to production in three steps.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.n} className="space-y-4">
                <span className="font-mono text-xs font-bold text-muted-foreground/50 tracking-widest">
                  {s.n}
                </span>
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {s.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-medium border-l border-border pl-4">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border/40">
        <div className="max-w-300 mx-auto px-6 py-20 sm:py-24">
          <div className="rounded-2xl bg-foreground text-background p-10 sm:p-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay pointer-events-none" />
            <div className="relative z-10 max-w-lg">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                Ready to build?
              </h2>
              <p className="text-background/70 font-medium text-sm leading-relaxed">
                Start with the community registry or open Studio to engineer your first protocol.
              </p>
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row gap-3 shrink-0">
              <Link href="/auth/register">
                <Button className="h-10 px-5 rounded-lg bg-background text-foreground hover:bg-background/90 font-bold text-sm shadow-none">
                  Create account
                </Button>
              </Link>
              <Link href="/discover">
                <Button variant="outline" className="h-10 px-5 rounded-lg border-background/20 bg-transparent text-background hover:bg-background/10 font-bold text-sm shadow-none">
                  Browse registry
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + support */}
      <section>
        <div className="max-w-300 mx-auto px-6 py-20 sm:py-24">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Questions
            </h2>
            <p className="text-muted-foreground font-medium">
              Common things people ask about Symdoc.
            </p>
          </div>
          <AboutSupportSection />
        </div>
      </section>
    </div>
  );
}
