import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handleGET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const settings = await db.collection("user_settings").findOne({ userId: auth.user.id });
    const prompts = await db.collection("prompts").find({ authorId: auth.user.id }).toArray();

    // Clean up sensitive data before exporting
    let safeSettings = {};
    if (settings) {
      safeSettings = {
        preferredModel: settings.preferredModel,
        updatedAt: settings.updatedAt
      };
    }

    const exportData = {
      user: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
      },
      settings: safeSettings,
      prompts: prompts.map(p => ({
        ...p,
        _id: undefined // Remove MongoDB internal ID for cleaner export
      }))
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="symdoc-export-${new Date().toISOString().split('T')[0]}.json"`,
      },
    });
  } catch (error) {
    console.error("Failed to export user data:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
