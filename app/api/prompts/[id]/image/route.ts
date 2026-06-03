import { NextRequest, NextResponse } from "next/server";
import { db } from "@/data/db";
import { ObjectId } from "mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const collection = db.collection("prompts");
    const prompt = await collection.findOne(
      { _id: new ObjectId(id) },
      { projection: { resultImageUrl: 1 } }
    );

    if (!prompt || !prompt.resultImageUrl) {
      return new NextResponse(null, { status: 404 });
    }

    const match = prompt.resultImageUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) {
      return new NextResponse(null, { status: 400 });
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, "base64");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=31536000, immutable", // Cache forever for absolute speed!
      },
    });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}
