import { NextRequest, NextResponse } from "next/server";
import { withApiErrors } from "@/lib/api-errors";
import { getAuth } from "@/lib/auth";
import { streamAIResponse } from "@/lib/ai";
import { limitAIUse } from "@/lib/ai-limits";
import { buildImproveMessages, parseImproveReply, parseImproveRequest } from "@/lib/improve";
import { getUserKeys } from "@/lib/user-keys";

export const maxDuration = 60;

async function handlePOST(request: NextRequest) {
  const input = parseImproveRequest(await request.json().catch(() => null));
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });

  const auth = await getAuth(request);
  const keys = await getUserKeys(auth?.user?.id);
  const limited = await limitAIUse(request, auth?.user?.id, keys);
  if (limited) return limited;
  const { system, user } = buildImproveMessages(input);

  let reply = "";
  try {
    for await (const chunk of streamAIResponse(system, [], user, keys)) reply += chunk;
  } catch (error) {
    console.error("Improve request failed:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "The AI provider could not complete this request. Check your key and model in Settings, or try again." },
      { status: 502 },
    );
  }

  const result = parseImproveReply(reply, input);
  if (!result) return NextResponse.json({ error: "The AI returned an answer we could not use. Please try again." }, { status: 502 });
  return NextResponse.json(result);
}

export const POST = withApiErrors(handlePOST);
