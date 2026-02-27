"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Github, Mail } from "lucide-react";

const FAQ = [
  {
    q: "How do I save my prompts?",
    a: "Sign in with an account, then use the Chat Studio. When you're happy with a system prompt, click \"Save\" in the prompt panel to store it as a draft or publish it to the community.",
  },
  {
    q: "What's the difference between Official and Community prompts?",
    a: "Official prompts are curated by the SYMDOC team. Community prompts are created and published by users. Both can be refined in the Chat Studio.",
  },
  {
    q: "Can I use SYMDOC without signing in?",
    a: "Yes. You can browse Discover, view prompt details, and use the Chat Studio. Your chats and prompts won't be saved until you sign in.",
  },
  {
    q: "How do I report a prompt?",
    a: "On any prompt detail page, click \"Report\" and submit a reason. We review reports and may remove content that violates our guidelines.",
  },
];

export default function SupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-3xl mx-auto p-6">
        <div className="mb-10">
          <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
            /support
          </code>
          <h1 className="text-4xl font-bold font-mono text-foreground mt-4 mb-2">
            Support
          </h1>
          <p className="text-muted-foreground font-mono">
            FAQ and how to get help
          </p>
        </div>

        <section className="mb-12">
          <h2 className="text-xl font-bold font-mono text-accent mb-4">
            Frequently asked questions
          </h2>
          <div className="space-y-2">
            {FAQ.map((item, i) => (
              <div
                key={i}
                className="border border-border bg-card rounded-none"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-mono text-sm hover:bg-muted/30 transition-colors"
                >
                  <span className="font-medium text-foreground">{item.q}</span>
                  {openIndex === i ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                </button>
                {openIndex === i && (
                  <div className="px-4 pb-3 pt-0 text-muted-foreground font-mono text-sm border-t border-border">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h2 className="text-xl font-bold font-mono text-accent mb-4">
            Get in touch
          </h2>
          <div className="flex flex-wrap gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-accent transition-colors"
            >
              <Github className="w-4 h-4" />
              GitHub Issues
            </a>
            <a
              href="mailto:support@symdoc.dev"
              className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-accent transition-colors"
            >
              <Mail className="w-4 h-4" />
              support@symdoc.dev
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
