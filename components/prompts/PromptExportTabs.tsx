"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Code2, Copy, Check, Terminal, Cpu } from "lucide-react";

interface PromptExportTabsProps {
  content: string;
}

export function PromptExportTabs({ content }: PromptExportTabsProps) {
  const [activeTab, setActiveTab] = useState<"gemini" | "vercel" | "openai" | "langchain">("gemini");
  const [copied, setCopied] = useState(false);

  // Escaping prompt content for triple quotes in Python / template literals in JS
  const escapedJS = content.replace(/`/g, "\\`").replace(/\${/g, "\\${");
  const escapedPython = content.replace(/"""/g, '\\"\\"\\"');

  const snippets = {
    gemini: `import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: 'Hello!',
  config: {
    systemInstruction: \`\n${escapedJS}\n\`
  }
});

console.log(response.text);`,

    vercel: `import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

const { text } = await generateText({
  model: google('gemini-2.5-flash'),
  system: \`\n${escapedJS}\n\`,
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
    setTimeout(() => setCopied(false), 2000);
  };

  const tabLabels = {
    gemini: "Gemini SDK (JS)",
    vercel: "Vercel AI SDK (TS)",
    openai: "OpenAI SDK (Python)",
    langchain: "LangChain (Python)",
  };

  return (
    <Card className="border-border bg-card p-6 rounded-none space-y-4 mt-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h3 className="font-bold font-mono text-sm text-accent flex items-center gap-2">
          <Code2 className="w-4 h-4" />
          Integration Boilerplate Boilerroom
        </h3>
        <Button
          onClick={handleCopy}
          variant="outline"
          size="sm"
          className="font-mono text-xs rounded-none h-8 border-border"
        >
          {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-green-500 animate-in fade-in" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
          {copied ? "Copied Snippet!" : "Copy Code"}
        </Button>
      </div>

      <div className="flex flex-wrap gap-1 bg-muted/30 p-1 border border-border rounded-none">
        {(["gemini", "vercel", "openai", "langchain"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setCopied(false);
            }}
            className={`flex-1 py-1.5 px-3 font-mono text-xs text-center border transition-all ${
              activeTab === tab
                ? "bg-accent border-accent text-accent-foreground font-bold"
                : "bg-transparent border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      <div className="relative">
        <pre className="bg-muted/45 border border-border p-4 rounded-none overflow-x-auto text-xs font-mono whitespace-pre max-h-[300px] leading-relaxed">
          {snippets[activeTab]}
        </pre>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
        <Terminal className="w-3.5 h-3.5 text-accent" />
        <span>Installs: {activeTab === "gemini" ? "npm i @google/genai" : activeTab === "vercel" ? "npm i ai @ai-sdk/google" : activeTab === "openai" ? "pip install openai" : "pip install langchain-google-genai langchain-core"}</span>
      </div>
    </Card>
  );
}
