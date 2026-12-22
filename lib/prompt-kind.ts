export type PromptKind = "system-message" | "ai-skill";

export const PROMPT_KINDS: { value: PromptKind; label: string }[] = [
  { value: "system-message", label: "System prompt" },
  { value: "ai-skill", label: "Skill" },
];

/** Older records may have no type, or the removed "task-template" type. */
export function normalizeKind(type: unknown): PromptKind {
  return type === "ai-skill" ? "ai-skill" : "system-message";
}

function frontmatter(content: string): string | null {
  return content.match(/^\s*---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? null;
}

/** A SKILL.md file starts with frontmatter holding a name and a description. */
export function detectKind(content: string): PromptKind {
  const header = frontmatter(content);
  return header && /^name:/m.test(header) && /^description:/m.test(header) ? "ai-skill" : "system-message";
}

export function skillName(content: string): string {
  const name = frontmatter(content)?.match(/^name:\s*(.+)$/m)?.[1] ?? "";
  return name.trim().replace(/^["']|["']$/g, "");
}
