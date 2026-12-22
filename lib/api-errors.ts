import { NextResponse } from "next/server";

/** Keep failures machine-readable so clients can display errors without JSON parse failures. */
export function withApiErrors<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof SyntaxError) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
      const name = error instanceof Error ? error.name : "UnknownError";
      const unavailable = ["MongoServerSelectionError", "MongoNetworkError", "MongoNetworkTimeoutError", "MongoPoolClearedError", "MongoWaitQueueTimeoutError"].includes(name);
      const code = (error as { codeName?: string; code?: unknown } | null)?.codeName ?? (error as { code?: unknown } | null)?.code ?? "";
      console.error("API request failed:", name, code);
      return NextResponse.json({ error: unavailable ? "Database unavailable. Please try again." : "Request failed. Please try again." }, { status: unavailable ? 503 : 500 });
    }
  };
}
