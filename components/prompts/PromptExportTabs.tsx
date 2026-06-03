"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Code2, Copy, Check, Terminal } from "lucide-react";
import { toast } from "sonner";

interface PromptExportTabsProps {
  content: string;
}

const TABS = ["gemini", "vercel", "openai", "langchain"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  gemini: "Gemini SDK (JS)",
  vercel: "Vercel AI SDK (TS)",
  openai: "OpenAI (Python)",
  langchain: "LangChain (Python)",
};

const INSTALL: Record<Tab, string> = {
  gemini: "npm i @google/genai",
  vercel: "npm i ai @ai-sdk/google",
  openai: "pip install openai",
  langchain: "pip install langchain-google-genai langchain-core",
};

export function PromptExportTabs({ content }: PromptExportTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("gemini");
  const [copied, setCopied] = useState(false);

  const escapedJS = content.replace(/`/g, "\\`").replace(/\${/g, "\\${");
  const escapedPython = content.replace(/"""/g, '\\"\\"\\"');

  const snippets: Record<Tab, string> = {
    gemini: `import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: 'Hello!',
  config: {
    systemInstruction: \`${escapedJS}\`
  }
});

console.log(response.text);`,

    vercel: `import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

const { text } = await generateText({
  model: google('gemini-2.5-flash'),
  system: \`${escapedJS}\`,
  prompt: 'Hello!',
});`,

    openai: `from openai import OpenAI

client = OpenAI()

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": """${escapedPython}"""},
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.choices[0].message.content)`,

    langchain: `from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI

model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")

prompt = ChatPromptTemplate.from_messages([
    ("system", """${escapedPython}"""),
    ("human", "{input}"),
])

chain = prompt | model
response = chain.invoke({"input": "Hello!"})
print(response.content)`,
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippets[activeTab]);
    setCopied(true);
    toast.success("Code snippet copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setCopied(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-card brutal-shadow mt-6 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-primary text-primary-foreground flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-accent" />
          <span className="font-bold font-sans tracking-tight text-base">
            Integration Snippets
          </span>
        </div>
        <Button
          onClick={handleCopy}
          size="sm"
          variant="outline"
          aria-label={`Copy ${TAB_LABELS[activeTab]} integration snippet`}
          className="rounded-lg border border-primary-foreground/30 font-sans font-bold text-[10px] h-8 px-3 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary transition-all focus-visible:ring-2 focus-visible:ring-accent"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 mr-1.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 mr-1.5" />
              Copy Code
            </>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 sm:flex border-b border-border divide-x-0 sm:divide-x divide-y sm:divide-y-0 divide-border bg-card/50">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            aria-pressed={activeTab === tab}
            className={`flex-1 py-3 px-2 font-sans font-bold text-[10px] uppercase tracking-wider transition-all text-center focus-visible:outline-none ${
              activeTab === tab
                ? "bg-accent/15 text-accent font-bold"
                : "bg-transparent text-foreground/60 hover:text-foreground hover:bg-foreground/5"
            }`}
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>

      {/* Code block */}
      <div className="bg-black">
        <pre className="!bg-neutral-950 p-5 overflow-x-auto text-xs font-mono leading-relaxed max-h-72 text-zinc-100 whitespace-pre border-0">
          {snippets[activeTab]}
        </pre>
      </div>

      {/* Install hint */}
      <div className="px-4 py-3 border-t-2 border-foreground bg-background flex items-center gap-2">
        <Terminal className="w-3.5 h-3.5 text-accent shrink-0" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
          {INSTALL[activeTab]}
        </span>
      </div>
    </div>
  );
}
