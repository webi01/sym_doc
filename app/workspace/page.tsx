"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  FileText,
  Globe,
  Lock,
  Trash2,
  Edit,
  Copy,
  MessageSquare,
  Clock,
} from "lucide-react";
import {
  Prompt,
  PromptCategory,
  PromptVisibility,
  CATEGORIES,
  createPrompt,
  createNewVersion,
} from "@/types/prompt";
import { loadPrompts, savePrompts, filterPrompts, sortPrompts } from "@/lib/prompts";

export default function WorkspacePage() {
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PromptCategory | "all">("all");
  const [visibilityFilter, setVisibilityFilter] = useState<PromptVisibility | "all">("all");
  const [sortBy, setSortBy] = useState<"updated" | "created" | "title">("updated");
  const [viewMode] = useState<"grid" | "list">("grid");
  const [showEditor, setShowEditor] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formCategory, setFormCategory] = useState<PromptCategory>("other");
  const [formVisibility, setFormVisibility] = useState<PromptVisibility>("private");

  useEffect(() => {
    const loaded = loadPrompts();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrompts(loaded);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      savePrompts(prompts);
    }
  }, [prompts, isLoaded]);

  const filteredPrompts = sortPrompts(
    filterPrompts(prompts, {
      category: categoryFilter,
      visibility: visibilityFilter,
      search,
    }),
    sortBy
  );

  const openNewPrompt = () => {
    setEditingPrompt(null);
    setFormTitle("");
    setFormDescription("");
    setFormContent("");
    setFormCategory("other");
    setFormVisibility("private");
    setShowEditor(true);
  };

  const openEditPrompt = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setFormTitle(prompt.title);
    setFormDescription(prompt.description);
    setFormContent(prompt.content);
    setFormCategory(prompt.category);
    setFormVisibility(prompt.visibility);
    setShowEditor(true);
  };

  const savePrompt = () => {
    if (!formTitle.trim() || !formContent.trim()) return;

    if (editingPrompt) {
      // Update existing prompt with new version
      const hasChanges = editingPrompt.content !== formContent;
      const updates: Partial<Prompt> = {
        title: formTitle,
        description: formDescription,
        content: formContent,
        category: formCategory,
        visibility: formVisibility,
        updatedAt: Date.now(),
      };

      if (hasChanges) {
        const newVersion = createNewVersion(editingPrompt, formContent, "Edited in workspace");
        updates.versions = [...editingPrompt.versions, newVersion];
      }

      setPrompts((prev) =>
        prev.map((p) => (p.id === editingPrompt.id ? { ...p, ...updates } : p))
      );
    } else {
      // Create new prompt
      const newPrompt = createPrompt({
        title: formTitle,
        description: formDescription,
        content: formContent,
        category: formCategory,
        visibility: formVisibility,
      });
      setPrompts((prev) => [newPrompt, ...prev]);
    }

    setShowEditor(false);
  };

  const deletePrompt = (id: string) => {
    if (confirm("Delete this prompt?")) {
      setPrompts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const duplicatePrompt = (prompt: Prompt) => {
    const duplicate = createPrompt({
      ...prompt,
      title: `${prompt.title} (Copy)`,
      visibility: "private",
    });
    setPrompts((prev) => [duplicate, ...prev]);
  };

  const handleUseInChat = (prompt: Prompt) => {
    // Store the selected prompt in sessionStorage for chat to use
    sessionStorage.setItem("symdoc_active_prompt", JSON.stringify(prompt));
    router.push("/chat");
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getCategoryLabel = (cat: PromptCategory) => {
    return CATEGORIES.find((c) => c.value === cat)?.label || cat;
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <p className="text-muted-foreground font-mono">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100dvh-64px)] overflow-auto bg-background w-full">
      {/* Header */}
      <div className="border-b border-border p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold font-mono">Workspace</h1>
            <p className="text-sm text-muted-foreground font-mono mt-1">
              {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} ·{" "}
              {prompts.filter((p) => p.visibility === "private").length} private
            </p>
          </div>
          <Button onClick={openNewPrompt} className="font-mono">
            <Plus className="w-4 h-4 mr-2" />
            New Prompt
          </Button>
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search prompts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-mono"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as PromptCategory | "all")}
            className="h-10 px-3 border border-border bg-background font-mono text-sm rounded-md"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value as PromptVisibility | "all")}
            className="h-10 px-3 border border-border bg-background font-mono text-sm rounded-md"
          >
            <option value="all">All Visibility</option>
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "updated" | "created" | "title")}
            className="h-10 px-3 border border-border bg-background font-mono text-sm rounded-md"
          >
            <option value="updated">Recently Updated</option>
            <option value="created">Recently Created</option>
            <option value="title">A-Z</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {filteredPrompts.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground font-mono mb-4">
              {prompts.length === 0 ? "No prompts yet" : "No prompts match your filters"}
            </p>
            {prompts.length === 0 && (
              <Button onClick={openNewPrompt} variant="outline" className="font-mono">
                <Plus className="w-4 h-4 mr-2" />
                Create your first prompt
              </Button>
            )}
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}>
            {filteredPrompts.map((prompt) => (
              <Card
                key={prompt.id}
                className={`bg-card border-border p-4 hover:border-accent/50 transition-colors ${
                  viewMode === "list" ? "flex items-center gap-4" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold font-mono truncate">{prompt.title}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      {prompt.visibility === "public" ? (
                        <Globe className="h-3 w-3 text-green-500" />
                      ) : (
                        <Lock className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  
                  {prompt.description && (
                    <p className="text-sm text-muted-foreground font-mono mb-3 line-clamp-2">
                      {prompt.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    <Badge variant="outline" className="text-xs font-mono">
                      {getCategoryLabel(prompt.category)}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(prompt.updatedAt)}
                    </span>
                    {prompt.versions.length > 1 && (
                      <span className="text-xs text-muted-foreground font-mono">
                        v{prompt.versions.length}
                      </span>
                    )}
                  </div>
                </div>

                <div className={`flex gap-1 ${viewMode === "list" ? "flex-col" : ""}`}>
                  <button
                    onClick={() => handleUseInChat(prompt)}
                    className="p-2 hover:bg-accent/10 rounded-md transition-colors"
                    title="Use in chat"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => openEditPrompt(prompt)}
                    className="p-2 hover:bg-accent/10 rounded-md transition-colors"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => duplicatePrompt(prompt)}
                    className="p-2 hover:bg-accent/10 rounded-md transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deletePrompt(prompt.id)}
                    className="p-2 hover:bg-destructive/10 rounded-md transition-colors text-destructive"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-bold font-mono">
                {editingPrompt ? "Edit Prompt" : "New Prompt"}
              </h2>
              <button
                onClick={() => setShowEditor(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            </div>
            
            <div className="p-4 space-y-4 overflow-auto flex-1">
              <div>
                <label className="block text-sm font-mono mb-1">Title *</label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., Code Reviewer Expert"
                  className="font-mono"
                />
              </div>
              
              <div>
                <label className="block text-sm font-mono mb-1">Description</label>
                <Input
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief description of what this prompt does"
                  className="font-mono"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-mono mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PromptCategory)}
                    className="w-full h-10 px-3 border border-border bg-background font-mono text-sm rounded-md"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-mono mb-1">Visibility</label>
                  <select
                    value={formVisibility}
                    onChange={(e) => setFormVisibility(e.target.value as PromptVisibility)}
                    className="w-full h-10 px-3 border border-border bg-background font-mono text-sm rounded-md"
                  >
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-mono mb-1">System Message *</label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Enter your system message..."
                  className="w-full h-64 px-3 py-2 border border-border bg-background font-mono text-sm rounded-md resize-none"
                />
              </div>

              {editingPrompt && editingPrompt.versions.length > 1 && (
                <div>
                  <label className="block text-sm font-mono mb-2">Version History</label>
                  <div className="space-y-2 max-h-32 overflow-auto">
                    {editingPrompt.versions.slice().reverse().map((v, i) => (
                      <div key={v.id} className="flex items-center justify-between text-xs font-mono p-2 bg-muted/50 rounded">
                        <span>
                          v{editingPrompt.versions.length - i} · {formatDate(v.timestamp)}
                          {v.note && ` · ${v.note}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-border flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEditor(false)} className="font-mono">
                Cancel
              </Button>
              <Button
                onClick={savePrompt}
                disabled={!formTitle.trim() || !formContent.trim()}
                className="font-mono"
              >
                {editingPrompt ? "Save Changes" : "Create Prompt"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
