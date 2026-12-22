import { ObjectId } from "mongodb";
import { client, db } from "@/data/db";

// Keep account removal atomic: a failed cleanup must not report success or
// leave a partially deleted account. Atlas and local replica sets support this.
export async function deleteUserData(userId: string, preservePublic = false) {
  if (!ObjectId.isValid(userId)) return false;
  return client.withSession(session => session.withTransaction(async () => {
    const user = await db.collection("user").findOne({ _id: new ObjectId(userId) }, { session });
    if (!user) return false;
    // Teams were removed from the app; still clear any legacy records on deletion.
    const ownedTeams = await db.collection("teams").find({ ownerId: userId }, { session }).toArray();
    for (const team of ownedTeams) {
      const teamId = team._id.toString();
      await db.collection("prompts").updateMany({ teamId }, { $set: { teamId: null, isPublic: false } }, { session });
      await db.collection("team_members").deleteMany({ teamId }, { session });
      await db.collection("teams").deleteOne({ _id: team._id }, { session });
    }
    const promptFilter = { authorId: userId, ...(preservePublic ? { isPublic: { $ne: true } } : {}) };
    const prompts = await db.collection("prompts").find(promptFilter, { session, projection: { _id: 1 } }).toArray();
    const promptIds = prompts.map(p => p._id.toString());
    const likes = await db.collection("prompt_likes").find({ userId }, { session }).toArray();
    for (const like of likes) {
      if (ObjectId.isValid(like.promptId)) await db.collection("prompts").updateOne(
        { _id: new ObjectId(like.promptId), likes: { $gt: 0 } }, { $inc: { likes: -1 } }, { session });
    }
    await db.collection("prompt_likes").deleteMany({ $or: [{ userId }, { promptId: { $in: promptIds } }] }, { session });
    await db.collection("prompt_reports").deleteMany({ $or: [{ userId }, { promptId: { $in: promptIds } }] }, { session });
    await db.collection("prompts").deleteMany(promptFilter, { session });
    if (preservePublic) await db.collection("prompts").updateMany({ authorId: userId }, { $set: { authorId: null, authorName: "Deleted User" } }, { session });
    for (const name of ["chats", "messages", "user_settings", "team_members"]) {
      await db.collection(name).deleteMany({ userId }, { session });
    }
    // Better Auth stores foreign keys as ObjectIds; also clean legacy strings.
    for (const name of ["session", "account"]) {
      await db.collection(name).deleteMany({ userId: { $in: [userId, new ObjectId(userId)] } }, { session });
    }
    await db.collection("user").deleteOne({ _id: new ObjectId(userId) }, { session });
    return true;
  }));
}
