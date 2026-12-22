export const promptFields = ["title", "content", "description", "category", "type", "useCase", "isPublic", "tags", "resultImageUrl", "resultImageAlt"] as const;
export const chatFields = ["title", "loadedPromptId", "systemPromptSnapshot", "contextFiles"] as const;

export function pickFields<T extends object>(input: T, fields: readonly string[]): Partial<T> {
  return Object.fromEntries(Object.entries(input).filter(([key, value]) => fields.includes(key) && value !== undefined)) as Partial<T>;
}

export function validateBody(body: unknown, kind: "prompt" | "chat", create = false): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Expected a JSON object";
  const value = body as Record<string, unknown>;
  const stringFields = kind === "prompt" ? ["title", "content", "description", "category", "type", "useCase", "resultImageUrl", "resultImageAlt"] : ["title", "systemPromptSnapshot"];
  for (const key of stringFields) {
    if (value[key] !== undefined && typeof value[key] !== "string") return `${key} must be a string`;
  }
  if (kind === "prompt") {
    for (const key of ["title", "content"]) {
      if ((create || value[key] !== undefined) && (typeof value[key] !== "string" || !(value[key] as string).trim())) return `${key} is required`;
    }
    if (value.type !== undefined && !["system-message", "ai-skill"].includes(value.type as string)) return "Invalid prompt type";
    if (typeof value.useCase === "string" && value.useCase.length > 4000) return "useCase must be under 4,000 characters";
    if (value.isPublic !== undefined && typeof value.isPublic !== "boolean") return "isPublic must be a boolean";
    if (value.tags !== undefined && (!Array.isArray(value.tags) || value.tags.length > 50 || value.tags.some(t => typeof t !== "string"))) return "tags must be an array of strings";
    if (value.resultImageUrl) {
      const match = (value.resultImageUrl as string).match(/^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]*={0,2})$/);
      if (!match || match[2].length % 4 !== 0) return "Result image must be a PNG, JPG, WEBP, or GIF upload";
      if (Buffer.byteLength(match[2], "base64") > 3 * 1024 * 1024) return "Result image must be smaller than 3MB";
    }
  }
  const promptId = value.loadedPromptId;
  if (promptId !== undefined && promptId !== null && (typeof promptId !== "string" || (promptId !== "" && !/^[a-f\d]{24}$/i.test(promptId)))) return "loadedPromptId must be a valid ID";
  if (value.contextFiles !== undefined && (!Array.isArray(value.contextFiles) || value.contextFiles.length > 20 || value.contextFiles.some(f => !f || typeof f !== "object" || [f.id, f.name, f.content].some(v => typeof v !== "string")))) return "Invalid context files";
  return null;
}
