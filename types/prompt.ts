export type PromptVisibility = "private" | "public";

export type PromptCategory = 
  | "safety"
  | "formatting"
  | "roles"
  | "coding"
  | "writing"
  | "moderation"
  | "data-extraction"
  | "reasoning"
  | "tools"
  | "other";

export interface PromptVersion {
  id: string;
  content: string;
  timestamp: number;
  note?: string;
}

export interface Prompt {
  id: string;
  title: string;
  description: string;
  content: string;
  category: PromptCategory;
  visibility: PromptVisibility;
  tags: string[];
  versions: PromptVersion[];
  createdAt: number;
  updatedAt: number;
}

export const CATEGORIES: { value: PromptCategory; label: string; description: string }[] = [
  { value: "safety", label: "Safety", description: "Content filtering, guardrails, abuse prevention" },
  { value: "formatting", label: "Formatting", description: "JSON, markdown, schema output control" },
  { value: "roles", label: "Roles", description: "Expert personas: engineer, writer, reviewer" },
  { value: "coding", label: "Coding", description: "Code generation, debugging, technical tasks" },
  { value: "writing", label: "Writing", description: "Content creation, summarization, editing" },
  { value: "moderation", label: "Moderation", description: "Community guidelines, content review" },
  { value: "data-extraction", label: "Data Extraction", description: "Parsing, structured output from unstructured data" },
  { value: "reasoning", label: "Reasoning", description: "Chain-of-thought, analysis, problem-solving" },
  { value: "tools", label: "Tools / Agents", description: "Tool use, agentic behavior, function calling" },
  { value: "other", label: "Other", description: "Miscellaneous or uncategorized" },
];

export function createPrompt(partial: Partial<Prompt> & { title: string; content: string }): Prompt {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: partial.title,
    description: partial.description || "",
    content: partial.content,
    category: partial.category || "other",
    visibility: partial.visibility || "private",
    tags: partial.tags || [],
    versions: [{
      id: crypto.randomUUID(),
      content: partial.content,
      timestamp: now,
      note: "Initial version",
    }],
    createdAt: now,
    updatedAt: now,
  };
}

export function createNewVersion(prompt: Prompt, newContent: string, note?: string): PromptVersion {
  return {
    id: crypto.randomUUID(),
    content: newContent,
    timestamp: Date.now(),
    note,
  };
}
