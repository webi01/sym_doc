import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { toggleLike } from "@/lib/prompts-db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const result = await toggleLike(id, auth.user.id);

  return NextResponse.json(result);
}
