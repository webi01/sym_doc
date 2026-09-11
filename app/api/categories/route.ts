import { withApiErrors } from "@/lib/api-errors";
import { NextResponse } from "next/server";
import { db } from "@/data/db";
import { CATEGORIES } from "@/types/prompt";

async function handleGET() {
  try {
    const categoriesCollection = db.collection("categories");
    const categories = await categoriesCollection.find().toArray();
    
    // If no categories in DB yet, return the default ones from the code
    if (categories.length === 0) {
      return NextResponse.json(CATEGORIES);
    }

    const mappedCategories = categories.map(c => ({
      id: c._id.toString(),
      value: c.value,
      label: c.label,
      description: c.description
    }));

    return NextResponse.json(mappedCategories);
  } catch (error) {
    console.error("GET categories error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
