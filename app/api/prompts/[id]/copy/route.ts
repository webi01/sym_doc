import { NextRequest, NextResponse } from "next/server";
import { incrementCopyCount } from "@/lib/prompts-db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  await incrementCopyCount(id);

  return NextResponse.json({ success: true });
}
