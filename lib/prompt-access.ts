import type { Prompt } from "@/types/prompt";

export function canReadPrompt(prompt: Prompt, userId?: string | null): boolean {
  if (prompt.isPublic || prompt.isOfficial) return true;
  return !!userId && prompt.authorId === userId;
}

/** Drop fields only the author may see. */
export function forViewer(prompt: Prompt, userId?: string | null): Prompt {
  if (userId && prompt.authorId === userId) return prompt;
  return { ...prompt, useCase: undefined };
}
