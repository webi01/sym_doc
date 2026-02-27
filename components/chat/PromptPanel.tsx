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
  Check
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
  const [saveForm, setSaveForm] = useState({
    title: "",
    description: "",
    category: "general" as Prompt["category"],
    isPublic: false,
  });

  useEffect(() => {
    const debounce = setTimeout(() => {
      onChange(localPrompt);
    }, 500);

    return () => clearTimeout(debounce);
  }, [localPrompt, onChange]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(systemPrompt);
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

  const panelContent = (
    <div className="flex flex-col h-full bg-background border-l border-border">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-bold font-mono text-sm">System Prompt</h2>
          {loadedPrompt && (
            <p className="text-xs text-muted-foreground font-mono">
              Loaded: {loadedPrompt.title}
            </p>
          )}
        </div>
        <div className="flex gap-1">
          <Button
            onClick={openLoadModal}
            size="sm"
            variant="ghost"
            className="font-mono text-xs rounded-none"
          >
            <Upload className="w-3 h-3 mr-1" />
            Load
          </Button>
          <Button
            onClick={() => setShowSaveModal(true)}
            size="sm"
            variant="ghost"
            className="font-mono text-xs rounded-none"
            disabled={!localPrompt.trim()}
          >
            <Save className="w-3 h-3 mr-1" />
            Save
          </Button>
        </div>
      </div>

      <div className="flex-1 p-4">
        <Textarea
          value={localPrompt}
          onChange={(e) => setLocalPrompt(e.target.value)}
          placeholder="Your system prompt will appear here. Start chatting or paste a prompt."
          className="h-full resize-none font-mono text-sm bg-muted/30"
        />
      </div>

      <div className="p-4 border-t border-border space-y-3">
        <div className="flex items-center justify-between">
          <span className={`text-xs font-mono ${isNearLimit ? "text-destructive" : "text-muted-foreground"}`}>
            {charCount.toLocaleString()} / {charLimit.toLocaleString()} characters
          </span>
          <span className="text-xs text-muted-foreground font-mono">
            {(charCount / 4).toLocaleString()} tokens
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleCopy}
            className="flex-1 bg-accent text-accent-foreground font-mono text-xs rounded-none"
            disabled={!localPrompt.trim()}
          >
            {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
            {copied ? "Copied!" : "Copy Prompt"}
          </Button>
          <Button
            onClick={handleClear}
            variant="outline"
            className="font-mono text-xs rounded-none"
            disabled={!localPrompt.trim()}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {showSaveModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold font-mono">Save Prompt</h3>
              <button onClick={() => setShowSaveModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-xs font-bold font-mono text-accent block mb-1">Title *</label>
                <Input
                  value={saveForm.title}
                  onChange={(e) => setSaveForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Senior Code Reviewer"
                  className="font-mono rounded-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono text-accent block mb-1">Description</label>
                <Input
                  value={saveForm.description}
                  onChange={(e) => setSaveForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief description of what this prompt does"
                  className="font-mono rounded-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono text-accent block mb-1">Category</label>
                <select
                  value={saveForm.category}
                  onChange={(e) => setSaveForm((p) => ({ ...p, category: e.target.value as Prompt["category"] }))}
                  className="w-full h-10 px-3 border border-border bg-background font-mono text-sm rounded-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveForm.isPublic}
                  onChange={(e) => setSaveForm((p) => ({ ...p, isPublic: e.target.checked }))}
                  className="accent-accent"
                />
                <span className="text-sm font-mono">Publish to community</span>
              </label>
            </div>
            <div className="p-4 border-t border-border flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowSaveModal(false)} className="font-mono rounded-none">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!saveForm.title.trim()}
                className="font-mono rounded-none"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {showLoadModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold font-mono">Load Prompt</h3>
              <button onClick={() => setShowLoadModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search prompts..."
                  className="pl-9 font-mono rounded-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
              {filteredPrompts.length === 0 ? (
                <p className="text-center text-muted-foreground font-mono text-sm py-8">
                  No prompts found
                </p>
              ) : (
                filteredPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => {
                      onLoadPrompt(prompt.id);
                      setShowLoadModal(false);
                    }}
                    className="w-full p-3 text-left border border-border hover:border-accent/50 bg-muted/30 rounded-none transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold font-mono text-sm">{prompt.title}</span>
                      <span className="text-xs text-muted-foreground font-mono">{prompt.likes} ♥</span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono line-clamp-2">{prompt.description}</p>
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
      <div className="fixed inset-0 z-40 md:hidden">
        <div className="absolute inset-0 bg-background" onClick={onMobileClose} />
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm">
          {panelContent}
        </div>
      </div>
    );
  }

  return (
    <aside className="w-[380px] border-l border-border hidden md:flex flex-col bg-background">
      {panelContent}
    </aside>
  );
}
