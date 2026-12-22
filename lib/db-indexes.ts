import { MongoServerError } from "mongodb";
import { db } from "@/data/db";

const RETRY_AFTER = 60_000;
let initialization: Promise<void> | undefined;

async function createIndexes() {
  const results = await Promise.allSettled([
    // prompts
    db.collection("prompts").createIndex({ authorId: 1, createdAt: -1 }),
    db.collection("prompts").createIndex({ isOfficial: 1, createdAt: -1 }),
    db.collection("prompts").createIndex({ isOfficial: 1, isPublic: 1, teamId: 1, createdAt: -1 }),
    db.collection("prompts").createIndex({ likes: -1 }),
    db.collection("prompts").createIndex({ copyCount: -1 }),

    // prompt_likes — compound unique prevents duplicate likes
    db.collection("prompt_likes").createIndex({ promptId: 1, userId: 1 }, { unique: true }),
    db.collection("prompt_likes").createIndex({ userId: 1 }),

    db.collection("user_settings").createIndex({ userId: 1 }, { unique: true }),

    // daily AI request counts, removed when the day is over
    db.collection("ai_usage").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),

    // chats
    db.collection("chats").createIndex({ userId: 1, updatedAt: -1 }),

    // messages
    db.collection("messages").createIndex({ chatId: 1, createdAt: 1 }),
  ]);
  const errors = results.flatMap((result) => (result.status === "rejected" ? [result.reason] : []));
  // Without a connection the request cannot work anyway, so report that straight away.
  const unreachable = errors.find((error) => !(error instanceof MongoServerError));
  if (unreachable) throw unreachable;
  for (const error of errors) console.error("Index not created:", error.codeName ?? error.code, error.message);
  return errors.length === 0;
}

/**
 * Set up indexes once per server. An index that the database refuses (for example a unique
 * one blocked by duplicate records) is logged and retried later: the site still works without it.
 */
export async function ensureIndexes() {
  initialization ??= createIndexes().then(
    (complete) => {
      if (!complete) setTimeout(() => (initialization = undefined), RETRY_AFTER).unref();
    },
    (error) => {
      initialization = undefined;
      throw error;
    },
  );
  return initialization;
}
