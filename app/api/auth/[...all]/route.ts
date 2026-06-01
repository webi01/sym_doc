import { auth } from "@/lib/auth";
import { connectPromise } from "@/data/db";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

async function handle(request: Request) {
  await connectPromise;
  return handlers[request.method as keyof typeof handlers]?.(request);
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
