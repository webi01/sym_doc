"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Copy, Check, Eye, EyeOff, Sliders } from "lucide-react";
import { toast } from "sonner";

interface PromptVariableFormProps {
  content: string;
}

export function PromptVariableForm({ content }: PromptVariableFormProps) {
  const variables = useMemo(() => {
    const regex = /\{\{([^}]+)\}\}/g;
    const matches: string[] = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      if (!matches.includes(match[1])) matches.push(match[1]);
    }
    return matches;
  }, [content]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  if (variables.length === 0) return null;

  const getFilledPrompt = () => {
    let filled = content;
    variables.forEach((v) => {
      filled = filled.split(`{{${v}}}`).join(values[v] || `{{${v}}}`);
    });
    return filled;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(getFilledPrompt());
    setCopied(true);
    toast.success("Filled prompt copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border-4 border-foreground bg-background brutal-shadow mt-6">
      {/* Header */}
      <div className="p-4 border-b-4 border-foreground bg-accent text-black flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          <span className="font-black font-sans uppercase tracking-tighter text-base">
            Template Variables ({variables.length})
          </span>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          aria-expanded={showPreview}
          className="flex items-center gap-1.5 text-[10px] font-mono font-black uppercase tracking-widest border-2 border-black px-2 py-1 hover:bg-black hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          {showPreview ? (
            <EyeOff className="w-3 h-3" />
          ) : (
            <Eye className="w-3 h-3" />
          )}
          {showPreview ? "Hide Preview" : "Show Preview"}
        </button>
      </div>

      {/* Variable inputs */}
      <div className="p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          {variables.map((v) => (
            <div key={v} className="space-y-2">
              <label
                htmlFor={`prompt-variable-${v}`}
                className="text-[10px] font-black font-mono uppercase tracking-widest text-foreground flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-accent inline-block" />
                {v.replace(/[-_]/g, " ")}
              </label>
              <Input
                id={`prompt-variable-${v}`}
                value={values[v] || ""}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [v]: e.target.value }))
                }
                placeholder={`Enter ${v}`}
                className="rounded-none border-2 border-foreground bg-background font-mono font-bold text-xs h-10 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all"
              />
            </div>
          ))}
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="space-y-2">
            <p className="text-[10px] font-black font-mono uppercase tracking-widest text-foreground/60">
              Filled Prompt Preview
            </p>
            <pre className="bg-black text-green-400 border-2 border-foreground p-4 overflow-x-auto text-xs font-mono whitespace-pre-wrap max-h-48 leading-relaxed">
              {getFilledPrompt()}
            </pre>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t-2 border-foreground">
          <Button
            onClick={handleCopy}
            className={`rounded-none border-2 border-foreground font-sans font-black uppercase tracking-widest h-11 px-6 brutal-shadow-hover transition-all ${
              copied
                ? "bg-accent text-black"
                : "bg-foreground text-background hover:bg-accent hover:text-black"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy Filled Prompt
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
