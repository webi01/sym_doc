import { pickFields, chatFields } from "@/lib/validation";
import { ObjectId } from "mongodb";
import { db, client } from "@/data/db";
import { Chat, ChatSummary, CreateChatInput, UpdateChatInput, ChatWithMessages } from "@/types/chat";
import { Message } from "@/types/message";

interface ChatDocument extends Omit<Chat, "id"> {
  _id: ObjectId;
}

interface MessageDocument extends Omit<Message, "id"> {
  _id: ObjectId;
}

export async function getChats(userId: string): Promise<ChatSummary[]> {
  const collection = db.collection<ChatDocument>("chats");

  const chats = await collection
    .find({ userId })
    .project<Omit<ChatDocument, "systemPromptSnapshot" | "contextFiles"> & { hasPrompt: boolean }>({
      userId: 1, title: 1, loadedPromptId: 1, createdAt: 1, updatedAt: 1,
      hasPrompt: { $gt: ["$systemPromptSnapshot", ""] },
    })
    .sort({ updatedAt: -1 })
    .toArray();

  return chats.map((c) => ({
    id: c._id.toString(),
    userId: c.userId,
    title: c.title,
    loadedPromptId: c.loadedPromptId,
    hasPrompt: c.hasPrompt,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }));
}

/** A chat without its context files, which can be megabytes and are only needed by getChatWithMessages. */
export async function getChatById(id: string, userId: string): Promise<Chat | null> {
  const collection = db.collection<ChatDocument>("chats");

  if (!ObjectId.isValid(id)) return null;
  {
    const chat = await collection.findOne({ _id: new ObjectId(id), userId }, { projection: { contextFiles: 0 } });
    if (!chat) return null;
    return {
      id: chat._id.toString(),
      userId: chat.userId,
      title: chat.title,
      loadedPromptId: chat.loadedPromptId,
      systemPromptSnapshot: chat.systemPromptSnapshot,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
    };
  }
}

export async function getChatWithMessages(id: string, userId: string): Promise<ChatWithMessages | null> {
  const chatsCollection = db.collection<ChatDocument>("chats");
  const messagesCollection = db.collection<MessageDocument>("messages");

  if (!ObjectId.isValid(id)) return null;
  {
    const chat = await chatsCollection.findOne({ _id: new ObjectId(id), userId });
    if (!chat) return null;

    const messages = await messagesCollection
      .find({ chatId: id })
      .sort({ createdAt: 1, _id: 1 })
      .toArray();

    return {
      id: chat._id.toString(),
      userId: chat.userId,
      title: chat.title,
      loadedPromptId: chat.loadedPromptId,
      systemPromptSnapshot: chat.systemPromptSnapshot,
      contextFiles: chat.contextFiles || [],
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      messages: messages.map((m: MessageDocument) => ({
        id: m._id.toString(),
        chatId: m.chatId,
        userId: m.userId,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
      })),
    };
  }
}

export async function createChat(userId: string, input: CreateChatInput): Promise<Chat> {
  const collection = db.collection<ChatDocument>("chats");

  const now = Date.now();
  const chatDoc: Omit<ChatDocument, "_id"> = {
    userId,
    title: input.title || "New Chat",
    loadedPromptId: input.loadedPromptId || null,
    systemPromptSnapshot: input.systemPromptSnapshot || "",
    contextFiles: input.contextFiles || [],
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(chatDoc as ChatDocument);

  return {
    id: result.insertedId.toString(),
    userId: chatDoc.userId,
    title: chatDoc.title,
    loadedPromptId: chatDoc.loadedPromptId,
    systemPromptSnapshot: chatDoc.systemPromptSnapshot,
    contextFiles: chatDoc.contextFiles || [],
    createdAt: chatDoc.createdAt,
    updatedAt: chatDoc.updatedAt,
  };
}

/** Returns the chat without its context files, so autosaves do not send them back. */
export async function updateChat(id: string, userId: string, input: UpdateChatInput): Promise<Chat | null> {
  const collection = db.collection<ChatDocument>("chats");

  if (!ObjectId.isValid(id)) return null;

  const updateData: Partial<Omit<ChatDocument, "_id">> = {
    ...pickFields(input, chatFields),
    updatedAt: Date.now(),
  };

  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id), userId },
    { $set: updateData },
    { returnDocument: "after", projection: { contextFiles: 0 } }
  );

  if (!result) return null;
  return {
    id: result._id.toString(),
    userId: result.userId,
    title: result.title,
    loadedPromptId: result.loadedPromptId,
    systemPromptSnapshot: result.systemPromptSnapshot,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

export async function deleteChat(id: string, userId: string): Promise<boolean> {
  const chatsCollection = db.collection<ChatDocument>("chats");
  const messagesCollection = db.collection<MessageDocument>("messages");

  if (!ObjectId.isValid(id)) return false;

  return client.withSession(session => session.withTransaction(async () => {
    const chatResult = await chatsCollection.deleteOne({ _id: new ObjectId(id), userId }, { session });
    if (!chatResult.deletedCount) return false;
    await messagesCollection.deleteMany({ chatId: id }, { session });
    return true;
  }));
}

export async function createMessage(chatId: string, userId: string, role: "user" | "assistant", content: string): Promise<Message> {
  const collection = db.collection<MessageDocument>("messages");
  const chatsCollection = db.collection<ChatDocument>("chats");

  if (!ObjectId.isValid(chatId)) throw new Error("Chat not found");
  return client.withSession(session => session.withTransaction(async () => {
  const chat = await chatsCollection.findOne({ _id: new ObjectId(chatId), userId }, { session });
  if (!chat) throw new Error("Chat not found");

  const now = Date.now();
  const messageDoc: Omit<MessageDocument, "_id"> = {
    chatId,
    userId,
    role,
    content,
    createdAt: now,
  };

  const result = await collection.insertOne(messageDoc as MessageDocument, { session });

  await chatsCollection.updateOne(
    { _id: new ObjectId(chatId), userId },
    { $set: { updatedAt: now } },
    { session }
  );

  return {
    id: result.insertedId.toString(),
    chatId: messageDoc.chatId,
    userId: messageDoc.userId,
    role: messageDoc.role,
    content: messageDoc.content,
    createdAt: messageDoc.createdAt,
  };
  }));
}

export async function getChatMessages(chatId: string, limit = 20): Promise<Message[]> {
  const collection = db.collection<MessageDocument>("messages");

  const messages = await collection
    .find({ chatId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray();

  return messages.map((m: MessageDocument) => ({
    id: m._id.toString(),
    chatId: m.chatId,
    userId: m.userId,
    role: m.role,
    content: m.content,
    createdAt: m.createdAt,
  })).reverse();
}
