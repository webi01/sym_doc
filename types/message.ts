export interface Message {
  id: string;
  chatId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export interface CreateMessageInput {
  chatId: string;
  role: "user" | "assistant";
  content: string;
}
