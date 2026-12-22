import { db } from "@/data/db";

/** The user's own provider keys and model choice, if they saved any. */
export async function getUserKeys(userId?: string) {
  if (!userId) return undefined;
  const settings = await db.collection("user_settings").findOne({ userId });
  if (!settings) return undefined;
  return {
    openaiKey: settings.openaiKey as string | undefined,
    anthropicKey: settings.anthropicKey as string | undefined,
    geminiKey: settings.geminiKey as string | undefined,
    preferredModel: settings.preferredModel as string | undefined,
  };
}
