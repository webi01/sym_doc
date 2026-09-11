import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";
import { ObjectId } from "mongodb";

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
    const categoriesCollection = db.collection("categories");
    
    const result = await categoriesCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin DELETE category error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const DELETE = withApiErrors(handleDELETE);
