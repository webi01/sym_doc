import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/data/db";

export async function GET(request: NextRequest) {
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

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth || !auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { openaiKey, anthropicKey, geminiKey, preferredModel } = body;

    const settingsCol = db.collection("user_settings");
    const existing = await settingsCol.findOne({ userId: auth.user.id });

    // Handle updates. If the submitted key is a masked key (e.g. contains '•••'), keep the existing one!
    let finalOpenaiKey = openaiKey;
    let finalAnthropicKey = anthropicKey;
    let finalGeminiKey = geminiKey;

    if (existing) {
      if (openaiKey && openaiKey.includes("••••")) {
        finalOpenaiKey = existing.openaiKey;
      }
      if (anthropicKey && anthropicKey.includes("••••")) {
        finalAnthropicKey = existing.anthropicKey;
      }
      if (geminiKey && geminiKey.includes("••••")) {
        finalGeminiKey = existing.geminiKey;
      }
    }

    const updateDoc = {
      userId: auth.user.id,
      openaiKey: finalOpenaiKey || "",
      anthropicKey: finalAnthropicKey || "",
      geminiKey: finalGeminiKey || "",
      preferredModel: preferredModel || "gemini-2.5-flash",
      updatedAt: Date.now(),
    };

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
