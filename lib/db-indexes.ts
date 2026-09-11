import { db } from "@/data/db";

let initialization: Promise<void> | undefined;

export async function ensureIndexes() {
  if (initialization) return initialization;
  initialization = (async () => {
    await Promise.all([
      // prompts
      db.collection("prompts").createIndex({ authorId: 1, createdAt: -1 }),
      db.collection("prompts").createIndex({ isOfficial: 1, createdAt: -1 }),
      db.collection("prompts").createIndex({ isOfficial: 1, isPublic: 1, teamId: 1, createdAt: -1 }),
      db.collection("prompts").createIndex({ teamId: 1, createdAt: -1 }),
      db.collection("prompts").createIndex({ likes: -1 }),
      db.collection("prompts").createIndex({ copyCount: -1 }),

      // prompt_likes — compound unique prevents duplicate likes
      db.collection("prompt_likes").createIndex({ promptId: 1, userId: 1 }, { unique: true }),
      db.collection("prompt_likes").createIndex({ userId: 1 }),

      db.collection("user_settings").createIndex({ userId: 1 }, { unique: true }),

      // chats
      db.collection("chats").createIndex({ userId: 1, updatedAt: -1 }),

      // messages
      db.collection("messages").createIndex({ chatId: 1, createdAt: 1 }),

      // team_members
      db.collection("team_members").createIndex({ userId: 1 }),
      db.collection("team_members").createIndex({ teamId: 1, userId: 1 }, { unique: true }),
    ]);
  })().catch((error) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}
