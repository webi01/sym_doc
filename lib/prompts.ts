import { Prompt, PromptCategory, PromptVisibility } from "@/types/prompt";

const STORAGE_KEY = "symdoc_prompts";

export function loadPrompts(): Prompt[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function savePrompts(prompts: Prompt[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
  } catch {
    console.error("Failed to save prompts");
  }
}

export function filterPrompts(
  prompts: Prompt[],
  options: {
    category?: PromptCategory | "all";
    visibility?: PromptVisibility | "all";
    search?: string;
  }
): Prompt[] {
  return prompts.filter((p) => {
    if (options.category && options.category !== "all" && p.category !== options.category) {
      return false;
    }
    if (options.visibility && options.visibility !== "all" && p.visibility !== options.visibility) {
      return false;
    }
    if (options.search) {
      const search = options.search.toLowerCase();
      return (
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.content.toLowerCase().includes(search) ||
        p.tags.some((t) => t.toLowerCase().includes(search))
      );
    }
    return true;
  });
}

export function sortPrompts(prompts: Prompt[], sortBy: "updated" | "created" | "title" = "updated"): Prompt[] {
  return [...prompts].sort((a, b) => {
    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    const field = sortBy === "updated" ? "updatedAt" : "createdAt";
    return b[field] - a[field];
  });
}
