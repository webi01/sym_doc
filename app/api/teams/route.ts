import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getUserTeams, createTeam } from "@/lib/teams-db";

async function handleGET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const teams = await getUserTeams(auth.user.id);
    return NextResponse.json(teams, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to load teams" }, { status: 500 });
  }
}

async function handlePOST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body) || (body.name !== undefined && (typeof body.name !== "string" || !body.name.trim())) || (body.description !== undefined && typeof body.description !== "string")) {
      return NextResponse.json({ error: "Invalid team fields" }, { status: 400 });
    }
    const { name, description } = body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json({ error: "Team name is required" }, { status: 400 });
    }

    const team = await createTeam(
      { name: name.trim(), description: description?.trim() },
      auth.user.id,
      auth.user.name || auth.user.email?.split("@")[0] || "Owner",
      auth.user.email || ""
    );

    return NextResponse.json(team, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err instanceof Error ? err.message : "") || "Failed to create team" }, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
