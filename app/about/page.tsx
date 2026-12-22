import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Zap,
  GitBranch,
  Braces,
  KeyRound,
  Globe,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Fit your use case",
    description:
      "Say what the prompt or skill is for and what goes wrong. Symdoc suggests specific changes, each with a reason.",
  },
  {
    icon: GitBranch,
    title: "You decide each change",
    description:
      "Keep or reject every suggested edit. The rest of your text stays exactly as you wrote it.",
  },
  {
    icon: Braces,
    title: "Variables",
    description:
      "Write {{placeholders}} in a prompt and fill them in when you copy it.",
  },
  {
    icon: KeyRound,
    title: "Your own key",
    description:
      "Use your own Gemini, OpenAI, or Anthropic key and pick the model that runs your requests.",
  },
  {
    icon: Globe,
    title: "Shared library",
    description:
      "Start from an official or community prompt, adapt it, and publish your own.",
  },
];

const steps = [
  {
    n: "01",
    title: "Bring it",
    body: "Paste a prompt or a skill, pick one from the library, or start from nothing.",
  },
  {
    n: "02",
    title: "Explain it",
    body: "Describe your use case and what is going wrong today.",
  },
  {
    n: "03",
    title: "Review it",
    body: "Keep the changes you agree with, then copy the prompt or download the skill.",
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
            Prompts and skills that fit your use case.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-medium leading-relaxed max-w-2xl mb-10">
            Symdoc helps developers adapt prompts and skills to what they are actually building.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/discover">
              <Button className="h-11 px-6 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-sm shadow-none">
                Browse registry <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="secondary" className="h-11 px-6 rounded-lg bg-transparent border border-border font-bold text-sm shadow-none hover:bg-foreground/5 hover:text-foreground text-foreground">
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
              What you can do
            </h2>
            <p className="text-muted-foreground font-medium">
              Everything is built around getting one prompt or skill right.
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
              Three steps.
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

      <section>
        <p className="max-w-300 mx-auto px-6 py-12 text-sm text-muted-foreground font-medium">
          Questions? See the{" "}
          <Link href="/support" className="text-foreground underline underline-offset-4 hover:text-accent">
            support page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
