import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  getTeamMembers,
  getUserRoleInTeam,
  addTeamMember,
  removeTeamMember,
  updateTeamMemberRole,
} from "@/lib/teams-db";

type Params = Promise<{ id: string }>;

async function handleGET(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const myRole = await getUserRoleInTeam(id, auth.user.id);
    if (!myRole) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const members = await getTeamMembers(id);
    return NextResponse.json(members);
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to load members" }, { status: 500 });
  }
}

async function handlePOST(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const myRole = await getUserRoleInTeam(id, auth.user.id);
    if (myRole !== "owner" && myRole !== "admin") {
      return NextResponse.json({ error: "Admins and Owners only." }, { status: 403 });
    }

    const body = await request.json();
    const { email, role } = body || {};
    if (role !== undefined && role !== "member" && role !== "admin") return NextResponse.json({ error: "Invalid role" }, { status: 400 });

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Valid user email is required" }, { status: 400 });
    }

    const result = await addTeamMember(id, email.trim().toLowerCase(), role || "member");
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.member, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to add member" }, { status: 500 });
  }
}

async function handlePATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const myRole = await getUserRoleInTeam(id, auth.user.id);
    if (myRole !== "owner" && myRole !== "admin") {
      return NextResponse.json({ error: "Admins and Owners only." }, { status: 403 });
    }

    const body = await request.json();
    const { userId, role } = body || {};

    if (typeof userId !== "string" || !userId || (role !== "member" && role !== "admin")) {
      return NextResponse.json({ error: "userId and role are required" }, { status: 400 });
    }

    const success = await updateTeamMemberRole(id, userId, role);
    if (!success) {
      return NextResponse.json({ error: "Failed to update role. Note: owner roles cannot be changed." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to update member" }, { status: 500 });
  }
}

async function handleDELETE(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const myRole = await getUserRoleInTeam(id, auth.user.id);
    if (!myRole) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // A user can remove themselves, but to remove others they must be owner or admin
    if (auth.user.id !== userId && myRole !== "owner" && myRole !== "admin") {
      return NextResponse.json({ error: "Access denied. Only Owners and Admins can remove other users." }, { status: 403 });
    }

    const success = await removeTeamMember(id, userId);
    if (!success) {
      return NextResponse.json({ error: "Failed to remove member. Note: owners cannot be removed." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to remove member" }, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
export const PATCH = withApiErrors(handlePATCH);
export const DELETE = withApiErrors(handleDELETE);
