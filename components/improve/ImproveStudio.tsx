"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Download, Loader2, Pencil, Save, Undo2, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { LIMITS, applyEdits, locateEdits, type Edit, type ImproveResult } from "@/lib/improve";
import { PROMPT_KINDS, detectKind, skillName, type PromptKind } from "@/lib/prompt-kind";
import { cn } from "@/lib/utils";
import type { Prompt } from "@/types/prompt";

interface Draft {
  step: "start" | "review";
  mode: "improve" | "create";
  /** null until the user overrides what was detected from the pasted text. */
  kindChoice: PromptKind | null;
  content: string;
  useCase: string;
  problem: string;
  pastProblems: string[];
  questions: string[];
  answers: string;
  summary: string;
  edits: Edit[];
  rejected: number[];
  title: string;
  /** The user's own saved prompt this draft updates, if any. */
  savedId: string | null;
}

const EMPTY: Draft = {
  step: "start",
  mode: "improve",
  kindChoice: null,
  content: "",
  useCase: "",
  problem: "",
  pastProblems: [],
  questions: [],
  answers: "",
  summary: "",
  edits: [],
  rejected: [],
  title: "",
  savedId: null,
};

const DRAFT_KEY = "symdoc_improve_draft";
const fieldClass =
  "font-sans text-sm border border-border bg-background rounded-xl focus-visible:ring-2 focus-visible:ring-accent/40";
const labelClass = "block text-sm font-semibold text-foreground mb-1.5";

/** The first page: bring a prompt or skill (or nothing), describe the use case, review the result. */
export function ImproveStudio({ promptId, children }: { promptId?: string; children?: ReactNode }) {
  const { data: session } = authClient.useSession();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  // Restore work in progress (for example after signing in), or load the prompt being adapted.
  useEffect(() => {
    let active = true;
    const restore = async () => {
      if (promptId) {
        const response = await fetch(`/api/prompts/${promptId}`).catch(() => null);
        if (!active) return;
        if (response?.ok) {
          const prompt: Prompt = await response.json();
          const own = (await authClient.getSession()).data?.user.id === prompt.authorId;
          if (!active) return;
          setDraft({
            ...EMPTY,
            kindChoice: prompt.type,
            content: prompt.content,
            useCase: prompt.useCase || "",
            title: prompt.title,
            savedId: own ? prompt.id : null,
          });
        } else {
          toast.error("Could not load that prompt");
        }
        window.history.replaceState(null, "", "/");
      } else {
        try {
          const saved = sessionStorage.getItem(DRAFT_KEY);
          if (saved) setDraft({ ...EMPTY, ...JSON.parse(saved) });
        } catch {
          // An unreadable draft is not worth interrupting the user for.
        }
      }
      setReady(true);
    };
    restore();
    return () => {
      active = false;
    };
  }, [promptId]);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Storage can be full or blocked; the page still works without it.
    }
  }, [draft, ready]);

  const kind = draft.kindChoice ?? detectKind(draft.content);
  const noun = kind === "ai-skill" ? "skill" : "prompt";
  const edits = useMemo(() => locateEdits(draft.content, draft.edits), [draft.content, draft.edits]);
  const rejected = useMemo(() => new Set(draft.rejected), [draft.rejected]);
  const result = applyEdits(draft.content, edits, rejected);

  const submit = async (mode: Draft["mode"], content: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          kind,
          content: mode === "improve" ? content : "",
          useCase: draft.useCase,
          problem: draft.problem,
          answers: draft.answers && `${draft.questions.join("\n")}\n\n${draft.answers}`,
          pastProblems: draft.pastProblems,
        }),
      });
      const data: ImproveResult & { error?: string } = await response.json();
      if (response.status === 429 && !session?.user) {
        // The draft is kept in this tab, so signing in continues where they left off.
        toast.error(data.error, { duration: 10_000, action: { label: "Sign in", onClick: () => window.location.assign("/auth/login?redirect=/") } });
        return;
      }
      if (!response.ok) throw new Error(data.error || "Request failed");
      if ("questions" in data) {
        update({ questions: data.questions, answers: "" });
        return;
      }
      const reviewed = {
        step: "review" as const,
        kindChoice: kind,
        questions: [],
        answers: "",
        problem: "",
        pastProblems: draft.problem.trim() ? [...draft.pastProblems, draft.problem].slice(-10) : draft.pastProblems,
        rejected: [],
      };
      if ("content" in data) update({ ...reviewed, content: data.content, summary: "First draft for your use case.", edits: [] });
      else update({ ...reviewed, content, summary: data.summary, edits: data.edits });
      setEditing(false);
      window.scrollTo({ top: 0 });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };

  const toggleEdit = (index: number) =>
    update({ rejected: rejected.has(index) ? draft.rejected.filter((i) => i !== index) : [...draft.rejected, index] });

  const copy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([result], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "SKILL.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  const title = draft.title || (kind === "ai-skill" ? skillName(result) : "");

  const save = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      const response = await fetch(draft.savedId ? `/api/prompts/${draft.savedId}` : "/api/prompts", {
        method: draft.savedId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content: result, type: kind, useCase: draft.useCase }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save");
      update({ savedId: data.id, title });
      toast.success("Saved to My Prompts");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const questions = draft.questions.length > 0 && (
    <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3">
      <label htmlFor="answers" className="block text-sm font-semibold">
        A few details would make this fit better
      </label>
      <ul className="list-disc pl-5 text-sm space-y-1">
        {draft.questions.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
      <Textarea
        id="answers"
        value={draft.answers}
        onChange={(e) => update({ answers: e.target.value })}
        maxLength={LIMITS.answers - 1000}
        placeholder="Answer in your own words"
        className={cn(fieldClass, "min-h-20")}
      />
    </div>
  );

  if (draft.step === "review") {
    const kept = edits.length - rejected.size;
    return (
      <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Button variant="outline" size="sm" onClick={() => update({ step: "start", content: result, edits: [], rejected: [] })} className="rounded-lg shadow-none">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>
          <div className="flex flex-wrap gap-2">
            {kind === "ai-skill" && (
              <Button variant="outline" onClick={download} className="rounded-lg shadow-none">
                <Download className="w-4 h-4 mr-1.5" /> Download SKILL.md
              </Button>
            )}
            <Button onClick={copy} className="rounded-lg shadow-none">
              {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
              {copied ? "Copied" : `Copy ${noun}`}
            </Button>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight mb-1">
          {edits.length ? `${edits.length} suggested ${edits.length === 1 ? "change" : "changes"}, ${kept} kept` : `Your ${noun}`}
        </h1>
        {draft.summary && <p className="text-muted-foreground max-w-3xl mb-6">{draft.summary}</p>}

        <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
          <div className="rounded-2xl border border-border bg-card overflow-hidden min-w-0">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border text-sm">
              <span className="font-semibold">{kind === "ai-skill" ? "SKILL.md" : "System prompt"}</span>
              <button
                type="button"
                onClick={() => {
                  // Editing by hand settles the current choices into the text.
                  if (!editing) update({ content: result, edits: [], rejected: [] });
                  setEditing(!editing);
                }}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                {editing ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                {editing ? "Done" : "Edit by hand"}
              </button>
            </div>
            {editing ? (
              <Textarea
                aria-label={`Edit ${noun}`}
                value={draft.content}
                onChange={(e) => update({ content: e.target.value })}
                className="min-h-[60vh] border-0 rounded-none font-mono text-sm focus-visible:ring-0 p-4"
              />
            ) : (
              <pre className="border-0 rounded-none p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
                {edits.map((edit, i) => (
                  <span key={i}>
                    {draft.content.slice(i ? edits[i - 1].end : 0, edit.start)}
                    {rejected.has(i) ? (
                      draft.content.slice(edit.start, edit.end)
                    ) : (
                      <>
                        {edit.end > edit.start && (
                          <del className="bg-red-500/15 text-red-700 dark:text-red-300">{draft.content.slice(edit.start, edit.end)}</del>
                        )}
                        {edit.insert && (
                          <ins className="bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 no-underline">{edit.insert}</ins>
                        )}
                      </>
                    )}
                  </span>
                ))}
                {draft.content.slice(edits.at(-1)?.end ?? 0)}
              </pre>
            )}
          </div>

          <div className="space-y-4">
            {edits.map((edit, i) => {
              const off = rejected.has(i);
              return (
                <div key={i} className={cn("rounded-xl border border-border bg-card p-4", off && "opacity-60")}>
                  <p className="text-sm leading-relaxed mb-3">
                    <span className="font-semibold">{i + 1}.</span> {edit.reason}
                  </p>
                  <Button size="sm" variant="outline" onClick={() => toggleEdit(i)} className="h-8 rounded-lg shadow-none text-xs">
                    {off ? <Undo2 className="w-3.5 h-3.5 mr-1.5" /> : <X className="w-3.5 h-3.5 mr-1.5" />}
                    {off ? "Use this change" : "Reject"}
                  </Button>
                </div>
              );
            })}

            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <label htmlFor="next-problem" className="block text-sm font-semibold">
                Still not right?
              </label>
              <Textarea
                id="next-problem"
                value={draft.problem}
                onChange={(e) => update({ problem: e.target.value })}
                maxLength={LIMITS.problem}
                placeholder="Say what is still wrong, or paste a bad answer"
                className={cn(fieldClass, "min-h-20")}
              />
              {questions}
              <Button onClick={() => submit("improve", result)} disabled={busy || !draft.problem.trim() || !result.trim()} className="w-full rounded-lg shadow-none">
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1.5" />}
                {busy ? "Working..." : "Improve again"}
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              {session?.user ? (
                <>
                  <label htmlFor="save-title" className="block text-sm font-semibold">
                    Save with its use case
                  </label>
                  <Input id="save-title" value={title} onChange={(e) => update({ title: e.target.value })} placeholder="Name" className={cn(fieldClass, "h-10")} />
                  <Button variant="outline" onClick={save} disabled={saving || !title.trim()} className="w-full rounded-lg shadow-none">
                    <Save className="w-4 h-4 mr-1.5" /> {draft.savedId ? "Save changes" : "Save to My Prompts"}
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  <Link href="/auth/login?redirect=/" className="text-foreground font-semibold underline underline-offset-4">
                    Sign in
                  </Link>{" "}
                  to save this. Your work stays in this tab.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const improving = draft.mode === "improve";
  return (
    <>
      <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-16">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-center mb-3">Make it fit your use case.</h1>
        <p className="text-muted-foreground text-center text-lg mb-8">
          Bring a prompt or a skill, or start from nothing. You approve every change.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft.mode, draft.content);
          }}
          className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted/50 border border-border" role="group" aria-label="What do you want to do?">
            {(["improve", "create"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={draft.mode === mode}
                onClick={() => update({ mode, questions: [], answers: "" })}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  draft.mode === mode ? "bg-background text-foreground border border-border" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode === "improve" ? "Improve what I have" : "Create a new one"}
              </button>
            ))}
          </div>

          {improving && (
            <div>
              <label htmlFor="content" className={labelClass}>
                Your prompt or skill
              </label>
              <Textarea
                id="content"
                value={draft.content}
                onChange={(e) => update({ content: e.target.value })}
                maxLength={LIMITS.content}
                placeholder="Paste a system prompt or a SKILL.md file"
                className={cn(fieldClass, "font-mono min-h-40 max-h-80")}
              />
              <Link href="/discover" className="inline-block mt-1.5 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
                Or pick one from the library
              </Link>
            </div>
          )}

          <fieldset className="flex items-center gap-4 text-sm">
            <legend className="sr-only">Type</legend>
            {PROMPT_KINDS.map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="kind" checked={kind === option.value} onChange={() => update({ kindChoice: option.value })} className="accent-foreground" />
                {option.label}
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="use-case" className={labelClass}>
              What is it for?
            </label>
            <Textarea
              id="use-case"
              value={draft.useCase}
              onChange={(e) => update({ useCase: e.target.value })}
              maxLength={LIMITS.useCase}
              placeholder={
                kind === "ai-skill"
                  ? "When should the agent use it? What tools and process do you have?"
                  : "Who uses it, what do they ask, and which AI model does it run on?"
              }
              className={cn(fieldClass, "min-h-24")}
            />
          </div>

          {improving && (
            <div>
              <label htmlFor="problem" className={labelClass}>
                What goes wrong today? <span className="font-normal text-muted-foreground">Optional</span>
              </label>
              <Textarea
                id="problem"
                value={draft.problem}
                onChange={(e) => update({ problem: e.target.value })}
                maxLength={LIMITS.problem}
                placeholder={kind === "ai-skill" ? "It isn't used when I ask for a report" : "Paste a bad answer, or describe the problem"}
                className={cn(fieldClass, "min-h-20")}
              />
            </div>
          )}

          {questions}

          <Button type="submit" disabled={busy || !draft.useCase.trim() || (improving && !draft.content.trim())} className="w-full h-11 rounded-xl font-bold shadow-none">
            {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
            {busy ? "Working on it..." : improving ? "Suggest changes" : `Write the ${noun}`}
          </Button>
        </form>
      </section>
      {children}
    </>
  );
}
