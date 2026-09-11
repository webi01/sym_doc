import { test } from "node:test";
import assert from "node:assert/strict";
import { readAIStream } from "../lib/ai-stream";
import { withApiErrors } from "../lib/api-errors";

function body(text: string) {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({ start(controller) {
    for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  } });
}
test("SSE parser preserves split UTF-8 and final unterminated events", async () => {
  const chunks = [];
  for await (const chunk of readAIStream(body('data:{"choices":[{"delta":{"content":"héllo"}}]}'), "openai")) chunks.push(chunk);
  assert.equal(chunks.join(""), "héllo");
});
test("provider stream errors are failures rather than empty successful messages", async () => {
  await assert.rejects(async () => { for await (const chunk of readAIStream(body('data: {"type":"error","error":{"message":"overloaded"}}\n\n'), "anthropic")) void chunk; }, /stream failed/);
});
test("API failures return JSON without exposing database details", async () => {
  const error = new Error("secret connection string"); error.name = "MongoServerSelectionError";
  const result = await withApiErrors(async () => { throw error; })();
  assert.equal(result.status, 503);
  assert.equal((await result.json()).error, "Database unavailable. Please try again.");
});

test("login redirects use existing routes and reject external destinations", async () => {
  const { safeRedirect } = await import("../lib/navigation");
  const { proxy } = await import("../proxy");
  const { NextRequest } = await import("next/server");
  for (const value of ["https://example.com", "//example.com", "/\\example.com", "javascript:alert(1)"]) assert.equal(safeRedirect(value), "/chat");
  assert.equal(safeRedirect("/my-prompts?tab=drafts"), "/my-prompts?tab=drafts");
  const response = proxy(new NextRequest("http://localhost:3000/my-prompts?tab=drafts"));
  const location = new URL(response.headers.get("location")!);
  assert.equal(location.pathname, "/auth/login");
  assert.equal(location.searchParams.get("redirect"), "/my-prompts?tab=drafts");
});
