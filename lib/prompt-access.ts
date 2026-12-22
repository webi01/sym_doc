import type { Prompt } from "@/types/prompt";

export function canReadPrompt(prompt: Prompt, userId?: string | null): boolean {
  if (prompt.isPublic || prompt.isOfficial) return true;
  return !!userId && prompt.authorId === userId;
}
