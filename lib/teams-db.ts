import { pickFields } from "@/lib/validation";
import { ObjectId } from "mongodb";
import { db, client } from "@/data/db";
import { Team, TeamMember, TeamRole, CreateTeamInput, UpdateTeamInput } from "@/types/team";

interface TeamDocument extends Omit<Team, "id"> {
  _id: ObjectId;
}

interface TeamMemberDocument extends Omit<TeamMember, "id"> {
  _id: ObjectId;
}

// Map MongoDB Document to typed interface
function mapTeamDoc(doc: TeamDocument): Team {
  const { _id, ...rest } = doc;
  return {
    ...rest,
    id: _id.toString(),
  };
}

function mapMemberDoc(doc: TeamMemberDocument): TeamMember {
  const { _id, ...rest } = doc;
  return {
    ...rest,
    id: _id.toString(),
  };
}

// ── Team Queries ─────────────────────────────────────────────────────────────

export async function getUserTeams(userId: string): Promise<Team[]> {
  const membersCollection = db.collection<TeamMemberDocument>("team_members");
  const teamsCollection = db.collection<TeamDocument>("teams");

  // Find all teamIds where user is a member
  const memberships = await membersCollection.find({ userId }).toArray();
  const teamIds = memberships.filter(m => ObjectId.isValid(m.teamId)).map((m) => new ObjectId(m.teamId));

  if (teamIds.length === 0) return [];

  const teams = await teamsCollection.find({ _id: { $in: teamIds } }).toArray();
  return teams.map(mapTeamDoc);
}

export async function getTeamById(id: string): Promise<Team | null> {
  const collection = db.collection<TeamDocument>("teams");
  if (!ObjectId.isValid(id)) return null;
  {
    const team = await collection.findOne({ _id: new ObjectId(id) });
    if (!team) return null;
    return mapTeamDoc(team);
  }
}

export async function createTeam(
  input: CreateTeamInput,
  ownerId: string,
  ownerName: string,
  ownerEmail: string
): Promise<Team> {
  const teamsCollection = db.collection<TeamDocument>("teams");
  const membersCollection = db.collection<TeamMemberDocument>("team_members");

  const now = Date.now();
  const teamDoc: Omit<TeamDocument, "_id"> = {
    name: input.name,
    description: input.description || "",
    createdAt: now,
    updatedAt: now,
    ownerId,
    ownerName,
  };

  return client.withSession(session => session.withTransaction(async () => {
  const teamResult = await teamsCollection.insertOne(teamDoc as TeamDocument, { session });
  const teamId = teamResult.insertedId.toString();

  // Create owner membership
  const memberDoc: Omit<TeamMemberDocument, "_id"> = {
    teamId,
    userId: ownerId,
    userName: ownerName,
    userEmail: ownerEmail,
    role: "owner" as TeamRole,
    joinedAt: now,
  };

  await membersCollection.insertOne(memberDoc as TeamMemberDocument, { session });

  return {
    ...teamDoc,
    id: teamId,
  };
  }));
}

export async function updateTeam(id: string, input: UpdateTeamInput): Promise<Team | null> {
  const collection = db.collection<TeamDocument>("teams");
  try {
    const updateData: Partial<Omit<TeamDocument, "_id">> = {
      ...pickFields(input, ["name", "description"]),
      updatedAt: Date.now(),
    };

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result) return null;
    return mapTeamDoc(result);
  } catch {
    return null;
  }
}

export async function deleteTeam(id: string): Promise<boolean> {
  const teamsCollection = db.collection<TeamDocument>("teams");
  const membersCollection = db.collection<TeamMemberDocument>("team_members");
  const promptsCollection = db.collection("prompts");

  if (!ObjectId.isValid(id)) return false;
  return client.withSession(session => session.withTransaction(async () => {
    const teamResult = await teamsCollection.deleteOne({ _id: new ObjectId(id) }, { session });
    if (!teamResult.deletedCount) return false;
    await membersCollection.deleteMany({ teamId: id }, { session });
    await promptsCollection.updateMany({ teamId: id }, { $set: { teamId: null, isPublic: false } }, { session });
    return true;
  }));
}

// ── Member Queries ───────────────────────────────────────────────────────────

export async function getTeamMembers(teamId: string): Promise<TeamMember[]> {
  const collection = db.collection<TeamMemberDocument>("team_members");
  const members = await collection.find({ teamId }).toArray();
  return members.map(mapMemberDoc);
}

export async function getUserRoleInTeam(teamId: string, userId: string): Promise<TeamRole | null> {
  const collection = db.collection<TeamMemberDocument>("team_members");
  {
    const membership = await collection.findOne({ teamId, userId });
    return membership ? membership.role : null;
  }
}

export async function addTeamMember(
  teamId: string,
  userEmail: string,
  role: TeamRole = "member"
): Promise<{ success: boolean; error?: string; member?: TeamMember }> {
  if (role !== "member" && role !== "admin") return { success: false, error: "Invalid role" };
  const membersCollection = db.collection<TeamMemberDocument>("team_members");
  const usersCollection = db.collection("user"); // Better Auth user collection

  try {
    // 1. Check if user is registered
    const registeredUser = await usersCollection.findOne({ email: userEmail });
    if (!registeredUser) {
      return { success: false, error: "User is not registered on SymDoc yet. They must sign up first." };
    }

    const userId = registeredUser._id.toString();
    const userName = registeredUser.name || registeredUser.email.split("@")[0];

    // 2. Check if already a member
    const existingMember = await membersCollection.findOne({ teamId, userId });
    if (existingMember) {
      return { success: false, error: "User is already a member of this team." };
    }

    // 3. Insert membership
    const memberDoc: Omit<TeamMemberDocument, "_id"> = {
      teamId,
      userId,
      userName,
      userEmail,
      role,
      joinedAt: Date.now(),
    };

    const result = await membersCollection.insertOne(memberDoc as TeamMemberDocument);

    return {
      success: true,
      member: {
        ...memberDoc,
        id: result.insertedId.toString(),
      },
    };
  } catch (err: unknown) {
    return { success: false, error: (err instanceof Error ? err.message : "") || "An unexpected error occurred" };
  }
}

export async function removeTeamMember(teamId: string, userId: string): Promise<boolean> {
  const collection = db.collection<TeamMemberDocument>("team_members");
  try {
    // Prevent removing the owner directly (must delete team or transfer ownership)
    const membership = await collection.findOne({ teamId, userId });
    if (membership && membership.role === "owner") {
      return false;
    }

    const result = await collection.deleteOne({ teamId, userId });
    return result.deletedCount > 0;
  } catch {
    return false;
  }
}

export async function updateTeamMemberRole(
  teamId: string,
  userId: string,
  role: TeamRole
): Promise<boolean> {
  const collection = db.collection<TeamMemberDocument>("team_members");
  try {
    // Cannot change owner role directly from this function (special rules apply)
    const membership = await collection.findOne({ teamId, userId });
    if (!membership || membership.role === "owner" || (role !== "member" && role !== "admin")) {
      return false;
    }

    const result = await collection.updateOne({ teamId, userId }, { $set: { role } });
    return result.matchedCount > 0;
  } catch {
    return false;
  }
}
