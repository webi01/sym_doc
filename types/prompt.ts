import type { PromptKind } from "@/lib/prompt-kind";

export type PromptCategory = string;

export interface Prompt {
  id: string;
  type: PromptKind;
  /** What the author uses it for. Private: only returned to the author. */
  useCase?: string;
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
  type?: PromptKind;
  useCase?: string;
  title: string;
  content: string;
  description?: string;
  category?: PromptCategory;
  isPublic?: boolean;
  tags?: string[];
  resultImageUrl?: string;
  resultImageAlt?: string;
  hasImage?: boolean;
}

export interface UpdatePromptInput {
  type?: PromptKind;
  useCase?: string;
  title?: string;
  content?: string;
  description?: string;
  category?: PromptCategory;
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
