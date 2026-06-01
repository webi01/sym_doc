"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, Check, Eye, EyeOff, Sliders } from "lucide-react";

interface PromptVariableFormProps {
  content: string;
}

export function PromptVariableForm({ content }: PromptVariableFormProps) {
  const [variables, setVariables] = useState<string[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    // Regex to match {{variable_name}}
    const regex = /\{\{([^}]+)\}\}/g;
    const matches: string[] = [];
    let match;
    
    while ((match = regex.exec(content)) !== null) {
      if (!matches.includes(match[1])) {
        matches.push(match[1]);
      }
    }

    setVariables(prev => {
      if (prev.join(',') !== matches.join(',')) {
        // Initialize empty values asynchronously to avoid cascading sync warnings
        setTimeout(() => {
          const initialValues: Record<string, string> = {};
          matches.forEach((v) => {
            initialValues[v] = "";
          });
          setValues(initialValues);
        }, 0);
        return matches;
      }
      return prev;
    });
  }, [content]);

  if (variables.length === 0) {
    return null;
  }

  const handleInputChange = (variable: string, val: string) => {
    setValues((prev) => ({ ...prev, [variable]: val }));
  };

  const getFilledPrompt = () => {
    let filled = content;
    variables.forEach((v) => {
      const val = values[v] || `{{${v}}}`;
      // Replace all occurrences of {{v}}
      filled = filled.split(`{{${v}}}`).join(val);
    });
    return filled;
  };

  const handleCopy = async () => {
    const filled = getFilledPrompt();
    await navigator.clipboard.writeText(filled);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-accent/30 bg-accent/5 p-6 rounded-none space-y-6 mt-6">
      <div className="flex items-center justify-between border-b border-accent/20 pb-3">
        <h3 className="font-bold font-mono text-sm text-accent flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          Template Variables Detected ({variables.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowPreview(!showPreview)}
          className="text-xs font-mono text-accent hover:bg-accent/10 hover:text-accent rounded-none h-7"
        >
          {showPreview ? <EyeOff className="w-3.5 h-3.5 mr-1" /> : <Eye className="w-3.5 h-3.5 mr-1" />}
          {showPreview ? "Hide Preview" : "Show Preview"}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {variables.map((v) => (
          <div key={v} className="space-y-1.5">
            <label className="text-[11px] font-bold font-mono text-accent uppercase">
              {v.replace(/[-_]/g, " ")}
            </label>
            <Input
              value={values[v] || ""}
              onChange={(e) => handleInputChange(v, e.target.value)}
              placeholder={`Enter value for ${v}`}
              className="rounded-none border-border bg-background/50 font-mono text-xs h-9 focus-visible:ring-accent focus-visible:border-accent"
            />
          </div>
        ))}
      </div>

      {showPreview && (
        <div className="space-y-2 animate-fade-in">
          <label className="text-[11px] font-bold font-mono text-accent uppercase block">
            Filled Prompt Preview
          </label>
          <pre className="bg-background border border-border p-4 rounded-none overflow-x-auto text-xs font-mono text-muted-foreground whitespace-pre-wrap max-h-48">
            {getFilledPrompt()}
          </pre>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleCopy}
          className="bg-accent text-accent-foreground font-mono text-xs rounded-none hover:bg-accent/80 h-9"
        >
          {copied ? <Check className="w-3.5 h-3.5 mr-1.5 animate-in fade-in" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
          {copied ? "Copied Filled Prompt!" : "Copy Filled Prompt"}
        </Button>
      </div>
    </Card>
  );
}
