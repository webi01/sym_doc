import { pickFields, promptFields } from "@/lib/validation";
import { normalizeKind } from "@/lib/prompt-kind";
import { ObjectId } from "mongodb";
import { db, client } from "@/data/db";
import {
  Prompt,
  PromptCategory,
  CreatePromptInput,
  UpdatePromptInput,
} from "@/types/prompt";

interface PromptDocument extends Omit<Prompt, "id"> {
  _id: ObjectId;
  /** Legacy: set on prompts saved to a team workspace before teams were removed. */
  teamId?: string | null;
}

export async function getPrompts(options: {
  tab?: "official" | "community";
  search?: string;
  category?: PromptCategory;
  sort?: "popular" | "newest" | "copies";
  page?: number;
  limit?: number;
  userId?: string;
  hasImage?: boolean;
  isPublic?: boolean;
}): Promise<{ prompts: Prompt[]; total: number }> {
  const collection = db.collection<PromptDocument>("prompts");

  const query: Record<string, unknown> = {};
  // Unscoped queries must never include private drafts or legacy team prompts.
  if (!options.userId) {
    query.$and = [{ $or: [{ isOfficial: true }, { isPublic: true }] }];
    query.teamId = { $in: [null, ""] };
  }

  if (options.tab === "official") {
    query.isOfficial = true;
  } else if (options.tab === "community") {
    query.isOfficial = false;
    query.isPublic = true;
    query.teamId = { $in: [null, ""] };
  }

  if (options.search) {
    query.$or = [
      { title: { $regex: options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { description: { $regex: options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { content: { $regex: options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
    ];
  }

  if (options.category) {
    query.category = options.category;
  }

  if (options.userId) {
    query.authorId = options.userId;
  }

  if (options.isPublic === true) {
    query.isPublic = true;
  } else if (options.isPublic === false) {
    query.isPublic = { $ne: true };
  }

  if (options.hasImage) {
    query.resultImageUrl = { $type: "string", $ne: "" };
  }

  const page = Number.isSafeInteger(options.page) ? Math.max(1, options.page!) : 1;
  const limit = Number.isSafeInteger(options.limit) ? Math.min(100, Math.max(1, options.limit!)) : 20;
  const skip = (page - 1) * limit;

  const sortOptions: Record<string, 1 | -1> = {};
  if (options.sort === "popular") {
    sortOptions.likes = -1;
  } else if (options.sort === "newest") {
    sortOptions.createdAt = -1;
  } else if (options.sort === "copies") {
    sortOptions.copyCount = -1;
  } else {
    sortOptions.createdAt = -1;
  }

  sortOptions._id = -1;

  const [prompts, total] = await Promise.all([
    collection.find(query, { projection: { resultImageUrl: 0, ...(options.userId ? {} : { useCase: 0 }) } }).sort(sortOptions).skip(skip).limit(limit).toArray(),
    collection.countDocuments(query),
  ]);

  return {
    prompts: prompts.map((p: PromptDocument) => {
      const { _id, ...rest } = p;
      return {
        ...rest,
        id: _id.toString(),
        type: normalizeKind(p.type),
      };
    }),
    total,
  };
}

export type PromptPreview = Pick<Prompt, "id" | "type" | "title" | "description">;

/** Just enough to link to public prompts, without loading their text. */
export async function getPromptPreviews(tab: "official" | "community", limit: number): Promise<PromptPreview[]> {
  const official = tab === "official";
  const prompts = await db
    .collection<PromptDocument>("prompts")
    .find(official ? { isOfficial: true, teamId: { $in: [null, ""] } } : { isOfficial: false, isPublic: true, teamId: { $in: [null, ""] } })
    .sort(official ? { copyCount: -1, _id: -1 } : { createdAt: -1, _id: -1 })
    .project<Pick<PromptDocument, "_id" | "type" | "title" | "description">>({ type: 1, title: 1, description: 1 })
    .limit(limit)
    .toArray();
  return prompts.map(({ _id, type, title, description }) => ({ id: _id.toString(), type: normalizeKind(type), title, description }));
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  const collection = db.collection<PromptDocument>("prompts");

  if (!ObjectId.isValid(id)) return null;
  {
    const prompt = await collection.findOne({ _id: new ObjectId(id) });
    if (!prompt) return null;
    const { _id, ...rest } = prompt;
    return {
      ...rest,
      id: _id.toString(),
      type: normalizeKind(rest.type),
    };
  }
}

export async function createPrompt(
  input: CreatePromptInput & { authorId: string; authorName: string },
): Promise<Prompt> {
  const collection = db.collection<PromptDocument>("prompts");

  const now = Date.now();
  const promptDoc: Omit<PromptDocument, "_id"> = {
    title: input.title,
    content: input.content,
    description: input.description || "",
    category: input.category || "other",
    type: normalizeKind(input.type),
    useCase: input.useCase || "",
    isOfficial: false,
    authorId: input.authorId,
    authorName: input.authorName,
    isPublic: input.isPublic || false,
    likes: 0,
    copyCount: 0,
    tags: input.tags || [],
    resultImageUrl: input.resultImageUrl,
    resultImageAlt: input.resultImageAlt,
    hasImage: !!input.resultImageUrl,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(promptDoc as PromptDocument);

  return {
    ...promptDoc,
    id: result.insertedId.toString(),
  };
}

export async function updatePrompt(
  id: string,
  authorId: string | null,
  input: UpdatePromptInput,
): Promise<Prompt | null> {
  const collection = db.collection<PromptDocument>("prompts");
  if (!ObjectId.isValid(id)) return null;

  const updateData: Partial<Omit<PromptDocument, "_id">> = {
    ...pickFields(input, promptFields),
    updatedAt: Date.now(),
  };

  if (input.resultImageUrl !== undefined) {
    updateData.hasImage = !!input.resultImageUrl;
  }

  // Publishing releases a prompt from its former team so it can be listed.
  if (input.isPublic) updateData.teamId = null;

  const query: Record<string, unknown> = { _id: new ObjectId(id) };
  if (authorId) {
    query.authorId = authorId;
  }

  const result = await collection.findOneAndUpdate(
    query,
    { $set: updateData },
    { returnDocument: "after" },
  );

  if (!result) return null;
  const { _id, ...rest } = result;
  return {
    ...rest,
    id: _id.toString(),
    type: normalizeKind(rest.type),
  };
}

export async function deletePrompt(
  id: string,
  authorId: string | null,
): Promise<boolean> {
  const collection = db.collection<PromptDocument>("prompts");

  if (!ObjectId.isValid(id)) return false;

  const query: Record<string, unknown> = { _id: new ObjectId(id) };
  if (authorId) {
    query.authorId = authorId;
  }

  return client.withSession(session => session.withTransaction(async () => {
    const result = await collection.deleteOne(query, { session });
    if (!result.deletedCount) return false;
    await db.collection("prompt_likes").deleteMany({ promptId: id }, { session });
    await db.collection("prompt_reports").deleteMany({ promptId: id }, { session });
    return true;
  }));
}

export async function toggleLike(
  id: string,
  userId: string,
): Promise<{ liked: boolean; likes: number }> {
  return client.withSession(session => session.withTransaction(async () => {
    const prompts = db.collection<PromptDocument>("prompts");
    const likesCollection = db.collection("prompt_likes");
    const prompt = await prompts.findOne({ _id: new ObjectId(id) }, { session });
    if (!prompt) throw new Error("Prompt not found");
    const existing = await likesCollection.findOne({ promptId: id, userId }, { session });
    if (existing) {
      await likesCollection.deleteOne({ _id: existing._id }, { session });
    } else {
      await likesCollection.insertOne({ promptId: id, userId, createdAt: new Date() }, { session });
    }
    const likes = await likesCollection.countDocuments({ promptId: id }, { session });
    await prompts.updateOne({ _id: prompt._id }, { $set: { likes } }, { session });
    return { liked: !existing, likes };
  }));
}

export async function isPromptLikedByUser(
  id: string,
  userId: string,
): Promise<boolean> {
  const likesCollection = db.collection("prompt_likes");
  try {
    const existing = await likesCollection.findOne({ promptId: id, userId });
    return !!existing;
  } catch {
    return false;
  }
}

// Batch version: single query instead of N separate findOne calls
export async function getLikedPromptIds(
  promptIds: string[],
  userId: string,
): Promise<Set<string>> {
  if (!promptIds.length) return new Set();
  const likesCollection = db.collection("prompt_likes");
  try {
    const docs = await likesCollection
      .find({ promptId: { $in: promptIds }, userId }, { projection: { promptId: 1, _id: 0 } })
      .toArray();
    return new Set(docs.map((d) => d.promptId as string));
  } catch {
    return new Set();
  }
}

export async function incrementCopyCount(id: string): Promise<void> {
  await db
    .collection<PromptDocument>("prompts")
    .updateOne({ _id: new ObjectId(id) }, { $inc: { copyCount: 1 } });
}

export async function getUserPromptStats(
  userId: string,
): Promise<{ total: number; totalLikes: number; totalCopies: number }> {
  const collection = db.collection<PromptDocument>("prompts");

  const result = await collection
    .aggregate([
      { $match: { authorId: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalLikes: { $sum: "$likes" },
          totalCopies: { $sum: "$copyCount" },
        },
      },
    ])
    .toArray();

  if (result.length === 0) {
    return { total: 0, totalLikes: 0, totalCopies: 0 };
  }

  return {
    total: result[0].total,
    totalLikes: result[0].totalLikes,
    totalCopies: result[0].totalCopies,
  };
}
