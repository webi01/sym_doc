export function extractVariables(content: string): string[] {
  return [...new Set([...content.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]))];
}

/** Replace {{name}} with its value; names without a value keep their placeholder. */
export function fillVariables(content: string, values: Record<string, string>): string {
  return content.replace(/\{\{([^}]+)\}\}/g, (placeholder, name: string) => values[name] || placeholder);
}
