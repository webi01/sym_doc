export interface ContextFile {
  id: string;
  name: string;
  content: string;
}

export interface Message {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export interface Chat {
  id: string;
  userId: string;
  title: string;
  loadedPromptId: string | null;
  systemPromptSnapshot: string;
  contextFiles?: ContextFile[];
  createdAt: number;
  updatedAt: number;
}

/** What the chat list needs; prompts and file contents are loaded with the chat itself. */
export type ChatSummary = Omit<Chat, "systemPromptSnapshot" | "contextFiles"> & { hasPrompt: boolean };

export interface ChatWithMessages extends Chat {
  messages: Message[];
}

export interface CreateChatInput {
  title?: string;
  loadedPromptId?: string | null;
  systemPromptSnapshot?: string;
  contextFiles?: ContextFile[];
}

export interface UpdateChatInput {
  loadedPromptId?: string | null;
  title?: string;
  systemPromptSnapshot?: string;
  contextFiles?: ContextFile[];
}
