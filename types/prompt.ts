export type ArtifactType = "system-message" | "task-template" | "ai-skill";

export const ARTIFACT_TYPES: {
  value: ArtifactType;
  label: string;
  description: string;
}[] = [
  {
    value: "system-message",
    label: "System Message",
    description: "Defines the AI's core behavior, rules, and persona",
  },
  {
    value: "task-template",
    label: "Task Template",
    description: "Structured prompt with variable slots for users to run",
  },
  {
    value: "ai-skill",
    label: "AI Skill",
    description: "Reusable custom guidelines, instructions, or actions",
  },
];

export type PromptCategory =
  | "coding-agent"
  | "support-agent"
  | "research-agent"
  | "writing-agent"
  | "data-agent"
  | "general"
  | "other";

export interface Prompt {
  id: string;
  type?: ArtifactType; // Optional on database read to support legacy entries (fallback to task-template or system-message)
  teamId?: string | null; // Optional on database read to support legacy entries
  title: string;
  content: string;
  description: string;
  category: PromptCategory;
  isOfficial: boolean;
  authorId: string | null;
  authorName: string;
  isPublic: boolean;
  likes: number;
  copyCount: number;
  tags: string[];
  resultImageUrl?: string;
  resultImageAlt?: string;
  hasImage?: boolean;
  createdAt: number;
  updatedAt: number;
  liked?: boolean;
}

export interface CreatePromptInput {
  title: string;
  content: string;
  description?: string;
  category?: PromptCategory;
  type?: ArtifactType;
  teamId?: string | null;
  isPublic?: boolean;
  tags?: string[];
  resultImageUrl?: string;
  resultImageAlt?: string;
  hasImage?: boolean;
}

export interface UpdatePromptInput {
  title?: string;
  content?: string;
  description?: string;
  category?: PromptCategory;
  type?: ArtifactType;
  teamId?: string | null;
  isPublic?: boolean;
  tags?: string[];
  resultImageUrl?: string;
  resultImageAlt?: string;
  hasImage?: boolean;
}

export const CATEGORIES: {
  value: PromptCategory;
  label: string;
  description: string;
}[] = [
  {
    value: "coding-agent",
    label: "Coding Agent",
    description: "Code generation, debugging, technical tasks",
  },
  {
    value: "support-agent",
    label: "Support Agent",
    description: "Customer service, help desk, troubleshooting",
  },
  {
    value: "research-agent",
    label: "Research Agent",
    description: "Information gathering, analysis, synthesis",
  },
  {
    value: "writing-agent",
    label: "Writing Agent",
    description: "Content creation, editing, summarization",
  },
  {
    value: "data-agent",
    label: "Data Agent",
    description: "Data analysis, visualization, queries",
  },
  {
    value: "general",
    label: "General",
    description: "General purpose AI assistant",
  },
  {
    value: "other",
    label: "Other",
    description: "Miscellaneous or uncategorized",
  },
];
