import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handlePOST(req: Request) {
  try {
    const session = await getAuth(req);

    if (!session || session.user.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { value, label, description } = body;

    if (!value || !label) {
      return NextResponse.json({ error: "Value and label are required" }, { status: 400 });
    }

    const categoriesCollection = db.collection("categories");
    
    // Check if category exists
    const existing = await categoriesCollection.findOne({ value });
    if (existing) {
      return NextResponse.json({ error: "Category with this value already exists" }, { status: 400 });
    }

    const result = await categoriesCollection.insertOne({
      value,
      label,
      description: description || "",
      createdAt: Date.now()
    });

    return NextResponse.json({ 
      success: true, 
      category: {
        id: result.insertedId.toString(),
        value,
        label,
        description
      } 
    });
  } catch (error) {
    console.error("Admin POST category error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const POST = withApiErrors(handlePOST);
