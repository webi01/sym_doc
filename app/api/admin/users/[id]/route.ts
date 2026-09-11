import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { deleteUserData } from "@/lib/users-db";

async function handleDELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const deleted = await deleteUserData(id, true);
    if (!deleted) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin DELETE user error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
export const DELETE = withApiErrors(handleDELETE);
