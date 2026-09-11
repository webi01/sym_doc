import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handleGET(req: Request) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Math.min(100000, Math.floor(Number(searchParams.get("page")) || 1)));
    const limit = Math.max(1, Math.min(100, Math.floor(Number(searchParams.get("limit")) || 20)));
    const search = (searchParams.get("search") || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const usersCollection = db.collection("user");
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      usersCollection
        .find(query, { projection: { id: 1, _id: 1, name: 1, email: 1, role: 1, createdAt: 1 } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      usersCollection.countDocuments(query),
    ]);

    // Better Auth stores id as a string field `id` or MongoDB `_id`
    const mappedUsers = users.map(u => ({
      id: u.id || u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role || "user",
      createdAt: u.createdAt,
    }));

    return NextResponse.json({ users: mappedUsers, total });
  } catch (error) {
    console.error("Admin GET users error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
export const GET = withApiErrors(handleGET);
