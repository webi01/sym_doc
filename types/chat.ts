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
  createdAt: number;
  updatedAt: number;
}

export interface ChatWithMessages extends Chat {
  messages: Message[];
}

export interface CreateChatInput {
  title?: string;
  loadedPromptId?: string | null;
  systemPromptSnapshot?: string;
}

export interface UpdateChatInput {
  title?: string;
  systemPromptSnapshot?: string;
}
