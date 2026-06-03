"use client";

/* eslint-disable @next/next/no-img-element -- User screenshots are stored as data URLs and should render directly. */
import { useState, useEffect, useRef } from "react";
import { Prompt } from "@/types/prompt";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Save,
  Upload,
  Copy,
  Trash2,
  Search,
  X,
  Check,
  Sparkles,
  Loader2,
  Sliders,
  Wand2,
  ChevronDown,
  RotateCcw,
  History,
  Code2,
  FileJson,
  FileText,
  Shield,
  AlignLeft,
  ListChecks,
  Image as ImageIcon,
} from "lucide-react";
import { CATEGORIES } from "@/types/prompt";
import { toast } from "sonner";

interface PromptPanelProps {
  systemPrompt: string;
  onChange: (prompt: string) => void;
  loadedPrompt: Prompt | null;
  onLoadPrompt: (promptId: string) => void;
  onCopy: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isAuthenticated?: boolean;
  onLoadGeneratedPrompt?: (content: string) => void;
}

// ── Refinement modes ────────────────────────────────────────────────────────
const REFINE_MODES = [
  {
    id: "general",
    label: "General",
    icon: Sparkles,
    description: "Improve clarity, structure, and robustness",
    systemPrompt:
      "You are an expert prompt engineer. Analyze the system prompt and optimize it for clarity, conciseness, structural organization (headings, lists, or XML tags if appropriate), and robustness against prompt injection / adversarial jailbreaks. Return ONLY the optimized prompt text. No preamble, no explanation, no markdown code fences.",
  },
  {
    id: "concise",
    label: "Concise",
    icon: AlignLeft,
    description: "Remove filler, tighten every sentence",
    systemPrompt:
      "You are an expert editor. Rewrite the system prompt to be as concise as possible without losing any meaning or behavioral rules. Remove filler phrases, redundant instructions, and verbose language. Every sentence must earn its place. Return ONLY the rewritten prompt. No preamble, no explanation, no markdown code fences.",
  },
  {
    id: "jailbreak",
    label: "Harden",
    icon: Shield,
    description: "Add injection & jailbreak guardrails",
    systemPrompt:
      "You are a security-focused prompt engineer. Strengthen the system prompt against prompt injection, jailbreak attempts, and adversarial manipulation. Add explicit refusal policies, scope constraints, and detection patterns for common attack vectors. Preserve all existing behavior. Return ONLY the hardened prompt. No preamble, no explanation, no markdown code fences.",
  },
  {
    id: "fewshot",
    label: "Few-shot",
    icon: ListChecks,
    description: "Add 2–3 worked examples to the prompt",
    systemPrompt:
      "You are an expert prompt engineer specializing in few-shot prompting. Add 2–3 high-quality, realistic worked examples to the system prompt that demonstrate the expected input/output format. Place them in a clearly labeled '## Examples' section. Do not change existing instructions. Return ONLY the updated prompt. No preamble, no explanation, no markdown code fences.",
  },
  {
    id: "xml",
    label: "XML Tags",
    icon: Code2,
    description: "Restructure using XML tags for model clarity",
    systemPrompt:
      "You are an expert prompt engineer. Restructure the system prompt using XML tags (e.g. <role>, <instructions>, <constraints>, <output_format>, <examples>) to make the sections explicit and machine-readable. Preserve all content and behavioral rules. Return ONLY the restructured prompt. No preamble, no explanation, no markdown code fences.",
  },
] as const;

type RefineModeId = (typeof REFINE_MODES)[number]["id"];

// ── Export formats ───────────────────────────────────────────────────────────
type ExportFormat = "text" | "json" | "openai" | "anthropic";

function buildExport(format: ExportFormat, content: string): string {
  switch (format) {
    case "json":
      return JSON.stringify({ system: content }, null, 2);
    case "openai":
      return JSON.stringify(
        { model: "gpt-4o", messages: [{ role: "system", content }] },
        null,
        2,
      );
    case "anthropic":
      return JSON.stringify(
        { model: "claude-opus-4-8-20251101", system: content, messages: [] },
        null,
        2,
      );
    default:
      return content;
  }
}

// ── Streaming helper ──────────────────────────────────────────────────────────
async function streamSSE(
  url: string,
  body: Record<string, unknown>,
  onChunk: (text: string) => void,
): Promise<void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done && !buffer) break;
    if (value) buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim().startsWith("data: ")) continue;
      try {
        const data = JSON.parse(line.trim().slice(6));
        if (data.error) throw new Error(data.error);
        if (data.content) onChunk(data.content);
      } catch (e) {
        if (e instanceof Error && e.message !== line) throw e;
      }
    }
    if (done) break;
  }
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
  onLoadGeneratedPrompt,
}: PromptPanelProps) {
  const [localPrompt, setLocalPrompt] = useState(systemPrompt);

  // modals
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showVersions, setShowVersions] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [copied, setCopied] = useState(false);

  // P1 — generate
  const [generateDescription, setGenerateDescription] = useState("");
  const [generateCategory, setGenerateCategory] = useState("general");
  const [generating, setGenerating] = useState(false);

  // P3 — versioning
  const [versions, setVersions] = useState<
    { content: string; label: string; at: number }[]
  >([]);

  // P4 — refine modes
  const [refining, setRefining] = useState(false);
  const [preRefinedPrompt, setPreRefinedPrompt] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);

  // variables
  const [variables, setVariables] = useState<string[]>([]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>(
    {},
  );

  const [saveForm, setSaveForm] = useState({
    title: "",
    description: "",
    category: "general" as Prompt["category"],
    isPublic: false,
    resultImageUrl: "",
    resultImageAlt: "",
  });

  const exportMenuRef = useRef<HTMLDivElement>(null);

  // ── Variable extraction ───────────────────────────────────────────────────
  useEffect(() => {
    const regex = /\{\{([^}]+)\}\}/g;
    const matches: string[] = [];
    let m;
    while ((m = regex.exec(localPrompt)) !== null) {
      if (!matches.includes(m[1])) matches.push(m[1]);
    }
    setVariables(matches);
  }, [localPrompt]);

  const getCompiledPrompt = () => {
    let compiled = localPrompt;
    variables.forEach((v) => {
      compiled = compiled
        .split(`{{${v}}}`)
        .join(variableValues[v] || `{{${v}}}`);
    });
    return compiled;
  };

  // ── Sync parent → local ───────────────────────────────────────────────────
  useEffect(() => {
    setLocalPrompt(systemPrompt);
  }, [systemPrompt]);

  // ── Sync loadedPrompt to saveForm ─────────────────────────────────────────
  useEffect(() => {
    if (loadedPrompt) {
      setSaveForm({
        title: loadedPrompt.title,
        description: loadedPrompt.description || "",
        category: loadedPrompt.category || "general",
        isPublic: loadedPrompt.isPublic || false,
        resultImageUrl: loadedPrompt.resultImageUrl || "",
        resultImageAlt: loadedPrompt.resultImageAlt || "",
      });
    } else {
      setSaveForm({
        title: "",
        description: "",
        category: "general",
        isPublic: false,
        resultImageUrl: "",
        resultImageAlt: "",
      });
    }
  }, [loadedPrompt]);

  // ── Debounced parent sync ─────────────────────────────────────────────────
  useEffect(() => {
    if (refining || generating) return;
    const t = setTimeout(() => onChange(getCompiledPrompt()), 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localPrompt, variableValues, refining, generating]);

  // ── Close export menu on outside click ───────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── P3: save a version snapshot ──────────────────────────────────────────
  const saveVersion = (content: string, label: string) => {
    setVersions((prev) => [
      { content, label, at: Date.now() },
      ...prev.slice(0, 19),
    ]);
  };

  const restoreVersion = (content: string) => {
    saveVersion(localPrompt, "Before restore");
    setLocalPrompt(content);
    onChange(content);
    setShowVersions(false);
    toast.success("Version restored");
  };

  // ── P1: Generate from scratch ─────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!generateDescription.trim() || generating) return;
    setGenerating(true);
    let generated = "";
    try {
      await streamSSE(
        "/api/prompts/generate",
        { description: generateDescription, category: generateCategory },
        (chunk) => {
          generated += chunk;
          setLocalPrompt(generated);
        },
      );
      saveVersion(localPrompt || "", "Before generate");
      onChange(generated);
      if (onLoadGeneratedPrompt) onLoadGeneratedPrompt(generated);
      setShowGenerateModal(false);
      setGenerateDescription("");
      toast.success("Prompt generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  // ── P4: AI Refine with mode ───────────────────────────────────────────────
  const handleAIRefine = async (modeId: RefineModeId) => {
    if (!localPrompt.trim() || refining) return;
    const mode = REFINE_MODES.find((m) => m.id === modeId)!;
    saveVersion(localPrompt, `Before refine (${mode.label})`);
    setPreRefinedPrompt(localPrompt);
    setShowDiff(false);
    setRefining(true);
    let refined = "";
    try {
      await streamSSE(
        "/api/prompts/improve",
        { prompt: localPrompt, systemPromptOverride: mode.systemPrompt },
        (chunk) => {
          refined += chunk;
          setLocalPrompt(refined);
        },
      );
      onChange(refined);
      toast.success(`Refined: ${mode.label}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Refine failed");
      setLocalPrompt(preRefinedPrompt ?? localPrompt);
    } finally {
      setRefining(false);
    }
  };

  // ── Copy / Export ─────────────────────────────────────────────────────────
  const handleExport = async (format: ExportFormat) => {
    const content = getCompiledPrompt();
    await navigator.clipboard.writeText(buildExport(format, content));
    if (format === "text") onCopy();
    setCopied(true);
    setShowExportMenu(false);
    setTimeout(() => setCopied(false), 2000);
    toast.success(
      format === "text"
        ? "Copied to clipboard"
        : `Copied as ${format.toUpperCase()} snippet`,
    );
  };

  const handleResultImageUpload = (file?: File) => {
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/gif",
    ];
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const allowedExts = ["png", "jpg", "jpeg", "webp", "gif"];
    
    const isAllowedType = allowedTypes.includes(file.type) || 
                          (fileExt && allowedExts.includes(fileExt));

    if (!isAllowedType) {
      toast.error("Please upload a PNG, JPG, WEBP, or GIF image");
      return;
    }

    if (file.size > 3_000_000) {
      toast.error("Screenshot must be smaller than 3MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setSaveForm((p) => ({
        ...p,
        resultImageUrl: reader.result as string,
        resultImageAlt:
          p.resultImageAlt || `${p.title || "Prompt"} result screenshot`,
      }));
    };
    reader.onerror = () => toast.error("Failed to read screenshot");
    reader.readAsDataURL(file);
  };

  // ── Save prompt ───────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!saveForm.title.trim()) return;
    try {
      const isEditing = !!loadedPrompt;
      const url = isEditing ? `/api/prompts/${loadedPrompt.id}` : "/api/prompts";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...saveForm, content: localPrompt }),
      });

      if (res.ok) {
        setShowSaveModal(false);
        if (!isEditing) {
          setSaveForm({
            title: "",
            description: "",
            category: "general",
            isPublic: false,
            resultImageUrl: "",
            resultImageAlt: "",
          });
        }
        toast.success(
          isEditing
            ? "Prompt updated successfully"
            : saveForm.isPublic
              ? "Prompt published to registry"
              : "Prompt saved to workspace",
        );
      } else if (res.status === 404 && isEditing) {
        // If updating failed because they don't own the prompt, save as a copy instead
        const createRes = await fetch("/api/prompts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...saveForm, content: localPrompt }),
        });
        if (createRes.ok) {
          setShowSaveModal(false);
          toast.success("Saved as a new copy in your workspace");
        } else {
          toast.error("Failed to save copy");
        }
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to save");
      }
    } catch {
      toast.error("Failed to save");
    }
  };

  const handleClear = () => {
    saveVersion(localPrompt, "Before clear");
    setLocalPrompt("");
    onChange("");
  };

  const loadSavedPrompts = async () => {
    try {
      const [offRes, myRes] = await Promise.all([
        fetch("/api/prompts?tab=official&limit=30"),
        isAuthenticated
          ? fetch("/api/prompts?tab=my&limit=80")
          : Promise.resolve(null),
      ]);
      const official = offRes.ok ? ((await offRes.json()).prompts ?? []) : [];
      const my = myRes?.ok ? ((await myRes.json()).prompts ?? []) : [];
      setPrompts([...my, ...official]);
    } catch {
      toast.error("Failed to load prompts");
    }
  };

  const openLoadModal = () => {
    loadSavedPrompts();
    setShowLoadModal(true);
  };

  const filteredPrompts = prompts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const charCount = systemPrompt.length;
  const charLimit = 32000;
  const isNearLimit = charCount > charLimit * 0.8;

  // ── Diff view ─────────────────────────────────────────────────────────────
  const renderDiff = () => {
    if (!preRefinedPrompt) return null;
    const oldLines = preRefinedPrompt.split("\n");
    const newLines = localPrompt.split("\n");
    const maxLen = Math.max(oldLines.length, newLines.length);
    const rows: React.ReactNode[] = [];
    for (let i = 0; i < maxLen; i++) {
      if (oldLines[i] !== newLines[i]) {
        if (oldLines[i] !== undefined)
          rows.push(
            <div
              key={`o${i}`}
              className="text-red-400 bg-red-950/30 line-through px-1"
            >
              - {oldLines[i] || " "}
            </div>,
          );
        if (newLines[i] !== undefined)
          rows.push(
            <div key={`n${i}`} className="text-green-400 bg-green-950/30 px-1">
              + {newLines[i] || " "}
            </div>,
          );
      }
    }
    return (
      <div className="border-2 border-foreground/30 bg-black font-mono text-[11px] overflow-x-auto max-h-48 brutal-shadow">
        <div className="px-3 py-1.5 border-b border-white/10 text-[10px] text-white/40 uppercase tracking-widest font-bold">
          Diff — red = removed · green = added
        </div>
        <div className="p-3 space-y-0.5">
          {rows.length ? (
            rows
          ) : (
            <span className="text-white/30">No changes</span>
          )}
        </div>
      </div>
    );
  };

  // ── Panel content ──────────────────────────────────────────────────────────
  const panelContent = (
    <div className="flex flex-col h-full bg-background border-l border-border relative overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-4 border-b border-border bg-card/50 shrink-0">
        <h2 className="font-bold font-sans tracking-tight text-foreground text-lg leading-none">
          System Protocol
        </h2>
        {loadedPrompt && (
          <p className="text-[10px] text-muted-foreground font-sans font-semibold mt-1 truncate">
            LOADED: {loadedPrompt.title}
          </p>
        )}
      </div>

      {/* Action rows */}
      <div className="border-b border-border bg-card shrink-0 px-4 py-4 space-y-3">
        {/* Row 1: Generate / Load / Save */}
        <div className="flex gap-2">
          <Button
            onClick={() => setShowGenerateModal(true)}
            size="sm"
            variant="outline"
            className="flex-1 min-w-0 font-sans font-semibold text-[11px] rounded-xl border border-border bg-card text-foreground hover:bg-foreground/5 brutal-shadow-sm-hover transition-all h-9"
          >
            <Wand2 className="w-3 h-3 mr-1 shrink-0" />
            Generate
          </Button>
          <Button
            onClick={openLoadModal}
            size="sm"
            variant="outline"
            className="flex-1 min-w-0 font-sans font-semibold text-[11px] rounded-xl border border-border bg-card text-foreground hover:bg-foreground/5 brutal-shadow-sm-hover transition-all h-9"
          >
            <Upload className="w-3 h-3 mr-1 shrink-0" />
            Load
          </Button>
          <Button
            onClick={() => setShowSaveModal(true)}
            size="sm"
            variant="outline"
            disabled={!localPrompt.trim()}
            className="flex-1 min-w-0 font-sans font-semibold text-[11px] rounded-xl border border-border bg-card text-foreground hover:bg-foreground/5 brutal-shadow-sm-hover transition-all h-9"
          >
            <Save className="w-3 h-3 mr-1 shrink-0" />
            Save
          </Button>
        </div>

        {/* Row 2: Polish select — full width */}
        <div className="flex items-center gap-2 min-w-0">
          <select
            defaultValue=""
            disabled={!localPrompt.trim() || refining}
            onChange={(e) => {
              const id = e.target.value as RefineModeId;
              if (id) handleAIRefine(id);
              e.target.value = "";
            }}
            className="w-0 flex-1 min-w-0 h-9 px-3 rounded-xl border border-border bg-card font-sans font-semibold text-[11px] focus:outline-none focus:border-accent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed brutal-shadow-sm-hover"
          >
            <option value="" disabled>
              {refining ? "Polishing…" : "AI Polish — pick a mode"}
            </option>
            {REFINE_MODES.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {mode.label} — {mode.description}
              </option>
            ))}
          </select>
          {refining && (
            <Loader2 className="w-4 h-4 animate-spin text-foreground/60 shrink-0" />
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 p-4 bg-dots">
        <Textarea
          value={localPrompt}
          onChange={(e) => setLocalPrompt(e.target.value)}
          placeholder="INPUT SYSTEM PARAMETERS... or click Generate to create one from scratch"
          className="flex-1 min-h-48 resize-none font-mono text-sm bg-background border border-border brutal-shadow-border p-4 focus-visible:ring-0 focus-visible:border-accent"
        />

        {/* Variables — P existing */}
        {variables.length > 0 && (
          <div className="rounded-2xl border border-border bg-card brutal-shadow shrink-0 overflow-hidden">
            <div className="flex items-center gap-2 bg-accent/10 text-accent px-4 py-2.5 border-b border-border">
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] font-bold font-sans">
                Variables ({variables.length})
              </span>
            </div>
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {variables.map((v) => (
                <div key={v} className="space-y-1">
                  <span className="text-[10px] font-sans font-bold text-foreground/75 block">
                    {v.replace(/[-_]/g, " ")}
                  </span>
                  <Input
                    value={variableValues[v] || ""}
                    onChange={(e) =>
                      setVariableValues((prev) => ({
                        ...prev,
                        [v]: e.target.value,
                      }))
                    }
                    placeholder={`Enter ${v}`}
                    className="rounded-lg border border-border bg-background font-mono text-xs h-8 px-2.5 focus-visible:ring-0 brutal-shadow-sm-hover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Diff — P3/P4 */}
        {preRefinedPrompt && preRefinedPrompt !== localPrompt && (
          <div className="shrink-0 space-y-2">
            <div className="flex justify-between items-center bg-accent/10 border border-accent/20 rounded-xl p-3">
              <span className="text-[10px] font-sans font-bold text-accent">
                AI Refinement Applied
              </span>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowDiff((v) => !v)}
                  variant="outline"
                  size="sm"
                  className="font-sans text-[10px] border border-border h-7 rounded-lg font-semibold bg-card hover:bg-foreground/5 transition-all px-3 brutal-shadow-sm-hover"
                >
                  {showDiff ? "Hide" : "Diff"}
                </Button>
                <Button
                  onClick={() => {
                    setLocalPrompt(preRefinedPrompt);
                    onChange(preRefinedPrompt);
                    setPreRefinedPrompt(null);
                    toast("Reverted to previous version");
                  }}
                  variant="outline"
                  size="sm"
                  className="font-mono text-[9px] uppercase tracking-wider border-2 border-foreground h-6 rounded-none font-bold bg-background hover:bg-destructive hover:text-white hover:border-destructive transition-all px-2"
                >
                  <RotateCcw className="w-2.5 h-2.5 mr-1" />
                  Undo
                </Button>
              </div>
            </div>
            {showDiff && renderDiff()}
          </div>
        )}

        {/* Version history — P3 */}
        {versions.length > 0 && (
          <div className="shrink-0">
            <button
              onClick={() => setShowVersions((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 border-2 border-foreground/30 text-foreground/60 hover:text-foreground hover:border-foreground transition-colors"
            >
              <span className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest">
                <History className="w-3 h-3" />
                Version History ({versions.length})
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${showVersions ? "rotate-180" : ""}`}
              />
            </button>
            {showVersions && (
              <div className="border-2 border-t-0 border-foreground/30 divide-y divide-foreground/10 max-h-48 overflow-y-auto">
                {versions.map((v, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 hover:bg-foreground/5"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono font-bold truncate text-foreground">
                        {v.label}
                      </p>
                      <p className="text-[9px] font-mono text-foreground/40">
                        {new Date(v.at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {" · "}
                        {v.content.length} chars
                      </p>
                    </div>
                    <Button
                      onClick={() => restoreVersion(v.content)}
                      variant="outline"
                      size="sm"
                      className="text-[9px] font-mono font-bold uppercase rounded-none border border-foreground/30 h-6 px-2 hover:border-foreground hover:bg-foreground hover:text-background transition-all shrink-0 ml-2"
                    >
                      Restore
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t-4 border-foreground bg-background p-4 space-y-3">
        <div className="flex items-center justify-between border-2 border-foreground px-3 py-2">
          <span
            className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isNearLimit ? "text-destructive" : "text-foreground"}`}
          >
          CHARS: {charCount.toLocaleString()} / {charLimit.toLocaleString()}
          </span>
          <span className="text-[10px] font-sans font-semibold text-muted-foreground">
            TOKENS: {Math.round(charCount / 4).toLocaleString()}
          </span>
        </div>

        <div className="flex gap-2">
          {/* Export split button — P2 */}
          <div className="flex flex-1" ref={exportMenuRef}>
            <Button
              onClick={() => handleExport("text")}
              disabled={!localPrompt.trim()}
              className="flex-1 bg-primary text-primary-foreground font-sans font-semibold text-sm rounded-l-xl border border-r-0 border-border brutal-shadow-sm-hover hover:bg-accent hover:text-accent-foreground transition-all h-12"
            >
              {copied ? (
                <Check className="w-4 h-4 mr-2" />
              ) : (
                <Copy className="w-4 h-4 mr-2" />
              )}
              {copied ? "Copied" : "Copy Payload"}
            </Button>
            <div className="relative">
              <Button
                onClick={() => setShowExportMenu((v) => !v)}
                disabled={!localPrompt.trim()}
                className="bg-primary text-primary-foreground font-sans rounded-r-xl border border-border brutal-shadow-sm-hover hover:bg-accent hover:text-accent-foreground transition-all h-12 px-2.5"
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
              {showExportMenu && (
                <div className="absolute bottom-full right-0 mb-1.5 bg-card border border-border rounded-xl brutal-shadow z-30 min-w-48 divide-y divide-border overflow-hidden">
                  {[
                    {
                      id: "text" as ExportFormat,
                      label: "Raw Text",
                      icon: FileText,
                      desc: "Plain prompt text",
                    },
                    {
                      id: "json" as ExportFormat,
                      label: "JSON",
                      icon: FileJson,
                      desc: '{ "system": "..." }',
                    },
                    {
                      id: "openai" as ExportFormat,
                      label: "OpenAI SDK",
                      icon: Code2,
                      desc: "messages array format",
                    },
                    {
                      id: "anthropic" as ExportFormat,
                      label: "Anthropic SDK",
                      icon: Code2,
                      desc: "system field format",
                    },
                  ].map(({ id, label, icon: Icon, desc }) => (
                    <button
                      key={id}
                      onClick={() => handleExport(id)}
                      className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-foreground/5 transition-colors"
                    >
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] font-bold font-sans block">
                          {label}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {desc}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={handleClear}
            variant="outline"
            disabled={!localPrompt.trim()}
            className="font-sans font-bold rounded-xl border border-border bg-card hover:bg-destructive hover:text-destructive-foreground brutal-shadow-sm-hover transition-all w-12 h-12 p-0 flex items-center justify-center"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* ── P1: Generate modal ──────────────────────────────────────────── */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-lg brutal-shadow">
            <div className="p-4 border-b-4 border-foreground flex items-center justify-between bg-accent text-black">
              <div className="flex items-center gap-2">
                <Wand2 className="w-5 h-5" />
                <h3 className="font-black font-sans uppercase tracking-tighter text-xl">
                  Generate Prompt
                </h3>
              </div>
              <button onClick={() => setShowGenerateModal(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">
                  Describe your use case *
                </label>
                <Textarea
                  value={generateDescription}
                  onChange={(e) => setGenerateDescription(e.target.value)}
                  placeholder="e.g. A customer support agent for a SaaS product that handles billing questions, technical issues, and escalations. It should be empathetic, concise, and never promise refunds."
                  className="font-mono font-bold text-sm border-2 border-foreground rounded-none min-h-32 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                      handleGenerate();
                  }}
                />
                <p className="text-[10px] font-mono text-foreground/40 mt-1 uppercase tracking-widest">
                  Cmd/Ctrl + Enter to generate
                </p>
              </div>
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">
                  Category
                </label>
                <select
                  value={generateCategory}
                  onChange={(e) => setGenerateCategory(e.target.value)}
                  className="w-full h-11 px-3 border-2 border-foreground bg-background font-mono font-bold text-sm rounded-none focus:outline-none focus:border-accent brutal-shadow-sm cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="p-4 border-t-4 border-foreground flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowGenerateModal(false)}
                className="font-sans font-black uppercase text-sm h-12 px-6 rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={!generateDescription.trim() || generating}
                className="font-sans font-black uppercase text-sm h-12 px-8 rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-hover transition-all disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 mr-2" /> Generate
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Save modal ──────────────────────────────────────────────────── */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-md brutal-shadow">
            <div className="p-4 border-b-4 border-foreground flex items-center justify-between bg-accent text-black">
              <h3 className="font-black font-sans uppercase tracking-tighter text-xl">
                Save Protocol
              </h3>
              <button onClick={() => setShowSaveModal(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">
                  Title *
                </label>
                <Input
                  value={saveForm.title}
                  onChange={(e) =>
                    setSaveForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="E.G., SENIOR CODE REVIEWER"
                  className="font-mono font-bold uppercase text-sm border-2 border-foreground rounded-none h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">
                  Description
                </label>
                <Input
                  value={saveForm.description}
                  onChange={(e) =>
                    setSaveForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="BRIEF PROTOCOL SUMMARY"
                  className="font-mono font-bold uppercase text-sm border-2 border-foreground rounded-none h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground block mb-2">
                  Category
                </label>
                <select
                  value={saveForm.category}
                  onChange={(e) =>
                    setSaveForm((p) => ({
                      ...p,
                      category: e.target.value as Prompt["category"],
                    }))
                  }
                  className="w-full h-12 px-3 border-2 border-foreground bg-background font-mono font-bold uppercase text-sm rounded-none focus:outline-none focus:border-accent brutal-shadow-sm cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-3 border-2 border-foreground p-4 bg-foreground/5">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-accent" />
                  <label className="text-xs font-bold font-mono uppercase tracking-widest text-foreground">
                    Optional result screenshot
                  </label>
                </div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-foreground/50 leading-relaxed">
                  Add a small PNG/JPG under 3MB showing what this prompt
                  produced in your own project. Avoid sensitive project data.
                </p>
                <label htmlFor="result-screenshot-upload" className="sr-only">
                  Upload optional result screenshot
                </label>
                <Input
                  id="result-screenshot-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleResultImageUpload(e.target.files?.[0])}
                  className="font-mono font-bold uppercase text-xs border-2 border-foreground rounded-none h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm file:mr-3 file:border-0 file:bg-foreground file:text-background file:font-mono file:font-bold file:uppercase"
                />
                {saveForm.resultImageUrl && (
                  <div className="space-y-3">
                    <img
                      src={saveForm.resultImageUrl}
                      alt={
                        saveForm.resultImageAlt ||
                        "Prompt result screenshot preview"
                      }
                      className="w-full max-h-40 object-contain border-2 border-foreground bg-background"
                    />
                    <label
                      htmlFor="result-screenshot-description"
                      className="text-[10px] font-mono font-black uppercase tracking-widest text-foreground/60"
                    >
                      Screenshot description
                    </label>
                    <Input
                      id="result-screenshot-description"
                      value={saveForm.resultImageAlt}
                      onChange={(e) =>
                        setSaveForm((p) => ({
                          ...p,
                          resultImageAlt: e.target.value,
                        }))
                      }
                      placeholder="SCREENSHOT DESCRIPTION"
                      className="font-mono font-bold uppercase text-xs border-2 border-foreground rounded-none h-10 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setSaveForm((p) => ({
                          ...p,
                          resultImageUrl: "",
                          resultImageAlt: "",
                        }))
                      }
                      className="w-full font-sans font-black uppercase text-xs h-10 rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all"
                    >
                      Remove Screenshot
                    </Button>
                  </div>
                )}
              </div>

              <label className="flex items-start gap-3 cursor-pointer p-4 border-2 border-foreground hover:bg-foreground/5 transition-colors">
                <input
                  type="checkbox"
                  checked={saveForm.isPublic}
                  onChange={(e) =>
                    setSaveForm((p) => ({ ...p, isPublic: e.target.checked }))
                  }
                  className="accent-foreground w-4 h-4 mt-0.5"
                />
                <span className="flex flex-col gap-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest">
                    PUBLISH TO REGISTRY
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-foreground/50 leading-relaxed">
                    Public prompts and their screenshots appear in the Registry.
                    Private drafts stay in Workspace only.
                  </span>
                </span>
              </label>
            </div>
            <div className="p-4 border-t-4 border-foreground flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSaveModal(false)}
                className="font-sans font-black uppercase text-sm h-12 px-6 rounded-none border-2 border-foreground bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!saveForm.title.trim()}
                className="font-sans font-black uppercase text-sm h-12 px-8 rounded-none border-2 border-foreground bg-accent text-black hover:bg-white brutal-shadow-hover transition-all disabled:opacity-50"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Load modal ──────────────────────────────────────────────────── */}
      {showLoadModal && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-background border-4 border-foreground rounded-none w-full max-w-md max-h-[80vh] flex flex-col brutal-shadow">
            <div className="p-4 border-b-4 border-foreground flex items-center justify-between bg-accent text-black">
              <h3 className="font-black font-sans uppercase tracking-tighter text-xl">
                Load Protocol
              </h3>
              <button onClick={() => setShowLoadModal(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 border-b-4 border-foreground bg-dots">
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
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {filteredPrompts.length === 0 ? (
                <p className="text-center text-foreground/50 font-mono font-bold uppercase tracking-widest text-sm py-12 border-2 border-dashed border-foreground/20">
                  NO MATCHING PROTOCOLS
                </p>
              ) : (
                filteredPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => {
                      if (localPrompt.trim())
                        saveVersion(
                          localPrompt,
                          `Before loading ${prompt.title}`,
                        );
                      onLoadPrompt(prompt.id);
                      setShowLoadModal(false);
                    }}
                    className="w-full p-4 text-left border-2 border-foreground bg-background hover:bg-accent hover:text-black brutal-shadow-sm transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black font-sans uppercase tracking-tighter text-base">
                        {prompt.title}
                      </span>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest border border-foreground px-2 py-0.5 group-hover:bg-background group-hover:text-foreground bg-foreground text-background shrink-0 ml-2">
                        {prompt.likes} ♥
                      </span>
                    </div>
                    <p className="text-xs font-mono font-bold line-clamp-2 opacity-70 group-hover:opacity-100">
                      {prompt.description}
                    </p>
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
        <div
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onMobileClose}
        />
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
