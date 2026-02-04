"use client";

import Link from "next/link";
import { ArrowRight, Code, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { createAuthClient } from "better-auth/react";

const { useSession } = createAuthClient();

export default function Home() {
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = useSession();
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <Link href="/docs">
            <div className="font-bold text-lg text-accent font-mono cursor-pointer hover:opacity-80 transition-opacity">
              /SYMDOC
            </div>
          </Link>

          {isPending ? (
            // Loading state
            <span className="text-xs font-mono text-muted-foreground">
              Loading...
            </span>
          ) : error ? (
            // Error state
            <span className="text-xs font-mono text-red-500">
              Error loading session
            </span>
          ) : session?.user?.name ? (
            // Logged-in state
            <div>{session.user.name}</div>
          ) : (
            // Not logged in
            <div className="flex items-center gap-4">
              <Link href="/docs">
                <Button
                  variant="outline"
                  className="rounded-none border-border bg-transparent text-xs font-mono h-8"
                >
                  Browse Docs
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  className="rounded-none border-border bg-transparent text-xs font-mono h-8"
                >
                  login
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-accent text-accent-foreground rounded-none text-xs font-mono h-8">
                  signup
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-8 py-32 space-y-8">
          <div className="space-y-4">
            <div className="inline-block">
              <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
                {"<system_message />"}
              </code>
            </div>
            <h1 className="text-6xl font-bold font-mono text-foreground leading-tight">
              Library for
              <br />
              <span className="text-accent">system prompts</span>
            </h1>
            <p className="text-lg text-muted-foreground font-mono max-w-2xl leading-relaxed">
              Developer-focused. Monospace-first. Production-ready. Browse,
              copy, customize, and deploy system message templates at scale.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <Link href="/docs">
              <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono text-sm h-10">
                <span>Explore Templates</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <a href="#features">
              <Button
                variant="outline"
                className="rounded-none border-border font-mono text-sm h-10 bg-transparent"
              >
                Learn More
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-8 py-24">
          <h2 className="text-3xl font-bold font-mono mb-12 text-accent">
            # features
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <Shield className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                Safety First
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Content filters, guardrails, and adversarial defense to secure
                your AI systems.
              </p>
            </Card>

            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <Code className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                Format Strict
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                JSON, markdown, and structured output templates for reliable
                parsing.
              </p>
            </Card>

            <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-colors">
              <Zap className="w-6 h-6 text-accent mb-4" />
              <h3 className="font-bold font-mono mb-2 text-foreground">
                Role Based
              </h3>
              <p className="text-sm text-muted-foreground font-mono">
                Expert personas: engineers, reviewers, writers, architects, and
                more.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-8 py-24">
          <h2 className="text-3xl font-bold font-mono mb-12 text-accent">
            how it works
          </h2>

          <div className="space-y-8">
            <div className="flex gap-8">
              <div className="shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                  1
                </div>
              </div>
              <div>
                <h3 className="font-bold font-mono mb-2 text-foreground">
                  Browse Categories
                </h3>
                <p className="text-muted-foreground font-mono">
                  Explore templates organized by category: safety, formatting,
                  roles, and more.
                </p>
              </div>
            </div>

            <div className="flex gap-8">
              <div className="shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                  2
                </div>
              </div>
              <div>
                <h3 className="font-bold font-mono mb-2 text-foreground">
                  Copy Templates
                </h3>
                <p className="text-muted-foreground font-mono">
                  One-click copy system messages. Customize variants for your
                  use case.
                </p>
              </div>
            </div>

            <div className="flex gap-8">
              <div className="shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-none bg-accent text-accent-foreground font-bold font-mono">
                  3
                </div>
              </div>
              <div>
                <h3 className="font-bold font-mono mb-2 text-foreground">
                  Deploy & Monitor
                </h3>
                <p className="text-muted-foreground font-mono">
                  Use in your API calls, log results, iterate based on outputs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 border-b border-border">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold font-mono text-foreground">
              Start building with{" "}
              <span className="text-accent">system prompts</span>
            </h2>
            <p className="text-muted-foreground font-mono max-w-2xl mx-auto text-lg">
              Copy production-ready templates. Customize for your use case.
              Deploy with confidence.
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Link href="/docs">
                <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono h-10">
                  <span>Explore All Templates</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <p className="text-xs text-muted-foreground font-mono">
            © 2026 System Message Library. A minimal, monospace documentation
            tool.
          </p>
        </div>
      </footer>
    </main>
  );
}
