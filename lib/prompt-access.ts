import type { Prompt } from "@/types/prompt";
import { getUserRoleInTeam } from "@/lib/teams-db";

export async function canReadPrompt(prompt: Prompt, userId?: string | null): Promise<boolean> {
  if (prompt.isPublic || prompt.isOfficial) return true;
  if (!userId) return false;
  if (prompt.authorId === userId) return true;
  return !!(prompt.teamId && await getUserRoleInTeam(prompt.teamId, userId));
}
