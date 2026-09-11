import { auth } from "@/lib/auth";
import { ensureIndexes } from "@/lib/db-indexes";
import { withApiErrors } from "@/lib/api-errors";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);
const handle = withApiErrors(async (request: Request) => {
  await ensureIndexes();
  const handler = handlers[request.method as keyof typeof handlers];
  return handler ? handler(request) : new Response(null, { status: 405 });
});
export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
