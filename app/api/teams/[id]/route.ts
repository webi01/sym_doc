import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getTeamById, getUserRoleInTeam, updateTeam, deleteTeam } from "@/lib/teams-db";

type Params = Promise<{ id: string }>;

async function handleGET(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const role = await getUserRoleInTeam(id, auth.user.id);
    if (!role) {
      return NextResponse.json({ error: "Access denied. You are not a member of this team." }, { status: 403 });
    }

    const team = await getTeamById(id);
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json({ ...team, userRole: role });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to load team" }, { status: 500 });
  }
}

async function handlePATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const role = await getUserRoleInTeam(id, auth.user.id);
    if (role !== "owner" && role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admins and Owners only." }, { status: 403 });
    }

    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body) || (body.name !== undefined && (typeof body.name !== "string" || !body.name.trim())) || (body.description !== undefined && typeof body.description !== "string")) {
      return NextResponse.json({ error: "Invalid team fields" }, { status: 400 });
    }
    const { name, description } = body;

    const team = await updateTeam(id, { name, description });
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json(team);
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to update team" }, { status: 500 });
  }
}

async function handleDELETE(request: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const role = await getUserRoleInTeam(id, auth.user.id);
    if (role !== "owner") {
      return NextResponse.json({ error: "Unauthorized. Owners only can disband the team." }, { status: 403 });
    }

    const success = await deleteTeam(id);
    if (!success) {
      return NextResponse.json({ error: "Failed to delete team" }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Team disbanded successfully" });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to delete team" }, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
export const PATCH = withApiErrors(handlePATCH);
export const DELETE = withApiErrors(handleDELETE);
