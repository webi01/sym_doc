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
    <div className="rounded-2xl border border-border bg-card brutal-shadow mt-6 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-accent/10 text-accent flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          <span className="font-bold font-sans tracking-tight text-base">
            Template Variables ({variables.length})
          </span>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          aria-expanded={showPreview}
          className="flex items-center gap-1.5 text-[10px] font-sans font-bold border border-accent/30 rounded-lg px-2.5 py-1 hover:bg-accent/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                className="text-[10px] font-sans font-bold text-foreground/75 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                {v.replace(/[-_]/g, " ")}
              </label>
              <Input
                id={`prompt-variable-${v}`}
                value={values[v] || ""}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [v]: e.target.value }))
                }
                placeholder={`Enter ${v}`}
                className="rounded-xl border border-border bg-background font-mono text-xs h-10 focus-visible:ring-0 brutal-shadow-sm transition-all"
              />
            </div>
          ))}
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="space-y-2">
            <p className="text-[10px] font-sans font-bold text-foreground/60">
              Filled Prompt Preview
            </p>
            <pre className="bg-card border border-border p-4 rounded-xl overflow-x-auto text-xs font-mono whitespace-pre-wrap max-h-48 leading-relaxed text-foreground/80">
              {getFilledPrompt()}
            </pre>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-border">
          <Button
            onClick={handleCopy}
            className={`rounded-xl border border-border font-sans font-bold text-sm h-11 px-6 brutal-shadow-hover transition-all ${
              copied
                ? "bg-accent text-accent-foreground border-accent"
                : "bg-primary text-primary-foreground hover:bg-primary/95"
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
