"use client";

import { useState, useEffect } from "react";
import { Prompt } from "@/types/prompt";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { 
  Save, 
  Upload, 
  Copy, 
  Trash2, 
  FileText, 
  Search,
  X,
  Check,
  Sparkles,
  Loader2,
  Sliders
} from "lucide-react";
import { CATEGORIES } from "@/types/prompt";

interface PromptPanelProps {
  systemPrompt: string;
  onChange: (prompt: string) => void;
  loadedPrompt: Prompt | null;
  onLoadPrompt: (promptId: string) => void;
  onCopy: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isAuthenticated?: boolean;
}

export function PromptPanel({
  systemPrompt,
  onChange,
  loadedPrompt,
  onLoadPrompt,
  onCopy,
  isMobileOpen,
  onMobileClose,
  isAuthenticated = false,
}: PromptPanelProps) {
  const [localPrompt, setLocalPrompt] = useState(systemPrompt);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [copied, setCopied] = useState(false);
  const [refining, setRefining] = useState(false);
  const [preRefinedPrompt, setPreRefinedPrompt] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [variables, setVariables] = useState<string[]>([]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [saveForm, setSaveForm] = useState({
    title: "",
    description: "",
    category: "general" as Prompt["category"],
    isPublic: false,
  });

  // Extract variables on localPrompt change
  useEffect(() => {
    const regex = /\{\{([^}]+)\}\}/g;
    const matches: string[] = [];
    let match;
    while ((match = regex.exec(localPrompt)) !== null) {
      if (!matches.includes(match[1])) {
        matches.push(match[1]);
      }
    }
    setVariables(matches);
  }, [localPrompt]);

  const getCompiledPrompt = () => {
    let compiled = localPrompt;
    variables.forEach((v) => {
      const val = variableValues[v] || `{{${v}}}`;
      compiled = compiled.split(`{{${v}}}`).join(val);
    });
    return compiled;
  };

  const handleAIRefine = async () => {
    if (!localPrompt.trim() || refining) return;
    setPreRefinedPrompt(localPrompt);
    setShowDiff(false);
    setRefining(true);

    try {
      const response = await fetch("/api/prompts/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: localPrompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to refine prompt");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let refinedPrompt = "";

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done && !buffer) break;

          if (value) {
            buffer += decoder.decode(value, { stream: true });
          }

          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("data: ")) {
              try {
                const data = JSON.parse(trimmedLine.slice(6));
                if (data.error) {
                  throw new Error(data.error);
                }
                if (data.content) {
                  refinedPrompt += data.content;
                  setLocalPrompt(refinedPrompt);
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }

          if (done) break;
        }
        onChange(refinedPrompt);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to refine prompt using AI.");
    } finally {
      setRefining(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (!refining) {
        onChange(getCompiledPrompt());
      }
    }, 500);

    return () => clearTimeout(debounce);
  }, [localPrompt, variableValues, onChange, refining, variables]);

  useEffect(() => {
    setLocalPrompt(systemPrompt);
  }, [systemPrompt]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(getCompiledPrompt());
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setLocalPrompt("");
    onChange("");
  };

  const handleSave = async () => {
    if (!saveForm.title.trim()) return;

    try {
      const response = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: saveForm.title,
          content: localPrompt,
          description: saveForm.description,
          category: saveForm.category,
          isPublic: saveForm.isPublic,
        }),
      });

      if (response.ok) {
        setShowSaveModal(false);
        setSaveForm({ title: "", description: "", category: "general", isPublic: false });
      }
    } catch (error) {
      console.error("Failed to save prompt:", error);
    }
  };

  const loadSavedPrompts = async () => {
    try {
      const [officialRes, myRes] = await Promise.all([
        fetch("/api/prompts?tab=official&limit=30"),
        isAuthenticated ? fetch("/api/prompts?tab=my&limit=80") : Promise.resolve(null),
      ]);
      const official = officialRes.ok ? (await officialRes.json()).prompts || [] : [];
      const my = myRes?.ok ? (await myRes.json()).prompts || [] : [];
      setPrompts([...my, ...official]);
    } catch (error) {
      console.error("Failed to load prompts:", error);
    }
  };

  const openLoadModal = () => {
    loadSavedPrompts();
    setShowLoadModal(true);
  };

  const filteredPrompts = prompts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const charCount = systemPrompt.length;
  const charLimit = 32000;
  const isNearLimit = charCount > charLimit * 0.8;

  const renderDiff = () => {
    if (!preRefinedPrompt) return null;
    const oldLines = preRefinedPrompt.split("\n");
    const newLines = localPrompt.split("\n");

    return (
      <div className="border-4 border-foreground bg-black text-green-400 font-mono text-[11px] p-4 space-y-1 overflow-x-auto max-h-[220px] brutal-shadow">
        <p className="text-[10px] text-white/50 border-b border-white/20 pb-2 mb-2 font-bold uppercase tracking-widest">
          DIFFERENTIAL MANIFEST (RED = OLD, GREEN = REFINED)
        </p>
        {oldLines.map((line, i) => {
          if (line !== newLines[i]) {
            return (
              <div key={`old-${i}`} className="text-red-500 bg-red-950/20 line-through">
                - {line || " "}
              </div>
            );
          }
          return null;
        })}
        {newLines.map((line, i) => {
          if (line !== oldLines[i]) {
            return (
              <div key={`new-${i}`} className="text-green-400 bg-green-950/20">
                + {line || " "}
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  };

  const panelContent = (
    <div className="flex flex-col h-full bg-background border-l-2 border-foreground relative overflow-hidden">
      {/* Header — title + loaded prompt name only */}
      <div className="px-4 pt-4 pb-3 border-b-2 border-foreground bg-accent shrink-0">
        <h2 className="font-black font-sans uppercase tracking-tighter text-black text-lg leading-none">System Protocol</h2>
        {loadedPrompt && (
          <p className="text-[10px] text-black/70 font-mono font-bold uppercase tracking-widest mt-1 truncate">
            LOADED: {loadedPrompt.title}
          </p>
        )}
      </div>

      {/* Action buttons row */}
      <div className="flex gap-2 px-4 py-3 border-b-4 border-foreground bg-accent shrink-0">
        <Button
          onClick={handleAIRefine}
          size="sm"
          variant="outline"
          disabled={!localPrompt.trim() || refining}
          className="flex-1 font-mono font-bold text-[10px] uppercase tracking-wider rounded-none border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background brutal-shadow-hover transition-all h-9"
        >
          {refining ? <Loader2 className="w-3 h-3 mr-1.5 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1.5" />}
          REFINE
        </Button>
        <Button
          onClick={openLoadModal}
          size="sm"
          variant="outline"
          className="flex-1 font-mono font-bold text-[10px] uppercase tracking-wider rounded-none border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background brutal-shadow-hover transition-all h-9"
        >
          <Upload className="w-3 h-3 mr-1.5" />
          LOAD
        </Button>
        <Button
          onClick={() => setShowSaveModal(true)}
          size="sm"
          variant="outline"
          disabled={!localPrompt.trim()}
          className="flex-1 font-mono font-bold text-[10px] uppercase tracking-wider rounded-none border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background brutal-shadow-hover transition-all h-9"
        >
          <Save className="w-3 h-3 mr-1.5" />
          SAVE
        </Button>
      </div>

      {/* Scrollable body — textarea + variables + diff */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 p-4 bg-dots">
        <Textarea
          value={localPrompt}
          onChange={(e) => setLocalPrompt(e.target.value)}
          placeholder="INPUT SYSTEM PARAMETERS..."
          className="flex-1 min-h-48 resize-none font-mono font-bold text-sm bg-background border-4 border-foreground brutal-shadow p-4 focus-visible:ring-0 focus-visible:border-accent"
        />

        {variables.length > 0 && (
          <div className="border-4 border-foreground bg-accent/20 brutal-shadow shrink-0">
            <div className="flex items-center gap-2 bg-accent text-black px-3 py-2 border-b-2 border-foreground">
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] font-black font-sans uppercase tracking-widest">
                Variables ({variables.length})
              </span>
            </div>
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {variables.map((v) => (
                <div key={v} className="space-y-1">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-foreground block">
                    {v.replace(/[-_]/g, " ")}
                  </span>
                  <Input
                    value={variableValues[v] || ""}
                    onChange={(e) => setVariableValues((prev) => ({ ...prev, [v]: e.target.value }))}
                    placeholder={`Enter ${v}`}
                    className="rounded-none border-2 border-foreground bg-background font-mono text-xs h-8 px-2 font-bold focus-visible:ring-0 brutal-shadow-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {preRefinedPrompt && preRefinedPrompt !== localPrompt && (
          <div className="shrink-0 space-y-2">
            <div className="flex justify-between items-center bg-accent/20 border-2 border-foreground p-2 brutal-shadow-sm">
              <span className="text-[9px] font-mono font-black text-foreground uppercase tracking-widest">
                AI Refinement Applied
              </span>
              <Button
                onClick={() => setShowDiff(!showDiff)}
                variant="outline"
                size="sm"
                className="font-mono text-[9px] uppercase tracking-wider border-2 border-foreground h-6 rounded-none font-bold bg-background hover:bg-foreground hover:text-background transition-all px-2"
              >
                {showDiff ? "Hide Changes" : "View Changes"}
              </Button>
            </div>
            {showDiff && renderDiff()}
          </div>
        )}
      </div>

      {/* Footer — stats + copy + clear, always visible */}
      <div className="shrink-0 border-t-4 border-foreground bg-background p-4 space-y-3">
        <div className="flex items-center justify-between border-2 border-foreground px-3 py-2">
          <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isNearLimit ? "text-destructive" : "text-foreground"}`}>
            CHARS: {charCount.toLocaleString()} / {charLimit.toLocaleString()}
          </span>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/60">
            TOKENS: {Math.round(charCount / 4).toLocaleString()}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleCopy}
            disabled={!localPrompt.trim()}
            className="flex-1 bg-foreground text-background font-sans font-black uppercase tracking-widest text-sm rounded-none border-2 border-foreground brutal-shadow-hover hover:bg-accent hover:text-black transition-all h-12"
          >
            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? "COPIED" : "COPY PAYLOAD"}
          </Button>
          <Button
            onClick={handleClear}
            variant="outline"
            disabled={!localPrompt.trim()}
            className="font-sans font-black rounded-none border-2 border-foreground bg-background hover:bg-destructive hover:text-destructive-foreground brutal-shadow-hover transition-all w-12 h-12 p-0"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* SAVE MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-md brutal-shadow">
            <div className="p-4 border-b-4 border-foreground flex items-center justify-between bg-accent text-black">
              <h3 className="font-black font-sans uppercase tracking-tighter text-xl">Save Protocol</h3>
              <button onClick={() => setShowSaveModal(false)} className="hover:text-background transition-colors">
                <X className="w-6 h-6 border-2 border-transparent hover:border-black" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">Title *</label>
                <Input
                  value={saveForm.title}
                  onChange={(e) => setSaveForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="E.G., SENIOR CODE REVIEWER"
                  className="font-mono font-bold uppercase text-sm border-2 border-foreground rounded-none h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">Description</label>
                <Input
                  value={saveForm.description}
                  onChange={(e) => setSaveForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="BRIEF PROTOCOL SUMMARY"
                  className="font-mono font-bold uppercase text-sm border-2 border-foreground rounded-none h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">Category</label>
                <select
                  value={saveForm.category}
                  onChange={(e) => setSaveForm((p) => ({ ...p, category: e.target.value as Prompt["category"] }))}
                  className="w-full h-12 px-3 border-2 border-foreground bg-background font-mono font-bold uppercase text-sm rounded-none focus:outline-none focus:border-accent brutal-shadow-sm cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer p-4 border-2 border-foreground hover:bg-foreground/5 transition-colors">
                <input
                  type="checkbox"
                  checked={saveForm.isPublic}
                  onChange={(e) => setSaveForm((p) => ({ ...p, isPublic: e.target.checked }))}
                  className="accent-foreground w-4 h-4 rounded-none"
                />
                <span className="text-xs font-mono font-bold uppercase tracking-widest">PUBLISH TO REGISTRY</span>
              </label>
            </div>
            <div className="p-4 border-t-4 border-foreground flex justify-end gap-4 bg-muted/30">
              <Button variant="outline" onClick={() => setShowSaveModal(false)} className="font-sans font-black uppercase text-sm h-12 px-8 rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all">
                ABORT
              </Button>
              <Button
                onClick={handleSave}
                disabled={!saveForm.title.trim()}
                className="font-sans font-black uppercase text-sm h-12 px-8 rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-hover transition-all disabled:opacity-50"
              >
                EXECUTE SAVE
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* LOAD MODAL */}
      {showLoadModal && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-md max-h-[80vh] flex flex-col brutal-shadow">
            <div className="p-4 border-b-4 border-foreground flex items-center justify-between bg-accent text-black">
              <h3 className="font-black font-sans uppercase tracking-tighter text-xl">Load Protocol</h3>
              <button onClick={() => setShowLoadModal(false)} className="hover:text-background transition-colors">
                <X className="w-6 h-6 border-2 border-transparent hover:border-black" />
              </button>
            </div>
            <div className="p-4 bg-dots border-b-4 border-foreground">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH REGISTRY..."
                  className="pl-10 font-mono font-bold uppercase tracking-widest text-sm rounded-none border-2 border-foreground h-12 bg-background focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {filteredPrompts.length === 0 ? (
                <p className="text-center text-foreground/50 font-mono font-bold uppercase tracking-widest text-sm py-12 border-2 border-dashed border-foreground/20">
                  NO MATCHING PROTOCOLS
                </p>
              ) : (
                filteredPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => {
                      onLoadPrompt(prompt.id);
                      setShowLoadModal(false);
                    }}
                    className="w-full p-4 text-left border-2 border-foreground bg-background hover:bg-accent hover:text-black brutal-shadow-sm hover:brutal-shadow-hover transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-black font-sans uppercase tracking-tighter text-lg">{prompt.title}</span>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest border-2 border-foreground px-2 py-0.5 group-hover:bg-background group-hover:text-foreground bg-foreground text-background">{prompt.likes} LIKES</span>
                    </div>
                    <p className="text-xs font-mono font-bold line-clamp-2 opacity-70 group-hover:opacity-100">{prompt.description}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isMobileOpen) {
    return (
      <div className="fixed inset-x-0 top-14 bottom-14 z-40 md:hidden">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onMobileClose} />
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm brutal-shadow">
          {panelContent}
        </div>
      </div>
    );
  }

  return (
    <aside className="w-95 shrink-0 border-l-4 border-foreground hidden md:block bg-background z-10 overflow-hidden">
      {panelContent}
    </aside>
  );
}
