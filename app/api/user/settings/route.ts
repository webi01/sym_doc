import { withApiErrors } from "@/lib/api-errors";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

async function handleGET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settingsCol = db.collection("user_settings");
    const settings = await settingsCol.findOne({ userId: auth.user.id });

    if (!settings) {
      return NextResponse.json({
        userId: auth.user.id,
        openaiKey: "",
        anthropicKey: "",
        geminiKey: "",
        preferredModel: "gemini-2.5-flash",
      });
    }

    // Mask keys before sending to client for security!
    const maskKey = (key?: string) => {
      if (!key) return "";
      if (key.length <= 8) return "••••••••";
      return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
    };

    return NextResponse.json({
      userId: settings.userId,
      openaiKey: maskKey(settings.openaiKey),
      anthropicKey: maskKey(settings.anthropicKey),
      geminiKey: maskKey(settings.geminiKey),
      preferredModel: settings.preferredModel || "gemini-2.5-flash",
    });
  } catch (error) {
    console.error("Failed to fetch user settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

async function handlePOST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Expected a JSON object" }, { status: 400 });
    }
    const updateDoc: Record<string, string | number> = { updatedAt: Date.now() };
    for (const field of ["openaiKey", "anthropicKey", "geminiKey", "preferredModel"]) {
      const value = body[field];
      if (value === undefined) continue;
      if (typeof value !== "string" || value.length > 1000) {
        return NextResponse.json({ error: `${field} must be a string under 1000 characters` }, { status: 400 });
      }
      // Omitted or masked keys must not overwrite credentials, including during
      // concurrent saves. An explicit empty string removes a key.
      if (field !== "preferredModel" && value.includes("••••")) continue;
      updateDoc[field] = value.trim();
    }
    const settingsCol = db.collection("user_settings");

    await settingsCol.updateOne(
      { userId: auth.user.id },
      { $set: updateDoc },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update user settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}

export const GET = withApiErrors(handleGET);
export const POST = withApiErrors(handlePOST);
