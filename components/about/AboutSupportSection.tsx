"use client";

import { useState } from "react";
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

export function AboutSupportSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <section className="border-t border-border pt-10 mb-10">
        <h2 className="text-xl font-bold font-sans text-accent mb-4">
          Support & FAQ
        </h2>
        <div className="space-y-2">
          {FAQ.map((item, i) => (
            <div
              key={i}
              className="border border-border bg-card rounded-xl overflow-hidden brutal-shadow-sm-hover transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full px-4 py-3 flex items-center justify-between text-left font-sans text-sm hover:bg-muted/30 transition-colors"
              >
                <span className="font-semibold text-foreground">{item.q}</span>
                {openIndex === i ? (
                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
              </button>
              {openIndex === i && (
                <div className="px-4 pb-4 pt-3 text-muted-foreground font-sans text-sm border-t border-border bg-background/30">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border pt-8">
        <h2 className="text-lg font-bold font-sans text-accent mb-4">
          Get in touch
        </h2>
        <div className="flex flex-wrap gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            <Github className="w-4 h-4" />
            GitHub Issues
          </a>
          <a
            href="mailto:support@symdoc.dev"
            className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            <Mail className="w-4 h-4" />
            support@symdoc.dev
          </a>
        </div>
      </section>
    </>
  );
}
