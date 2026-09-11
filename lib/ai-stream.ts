/** Decode SSE across arbitrary network chunks, including an unterminated final line. */
export async function* readAIStream(body: ReadableStream<Uint8Array>, provider: "openai" | "anthropic") {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = done ? "" : lines.pop() || "";
      for (const raw of lines) {
        const line = raw.trimEnd();
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trimStart();
        if (!data) continue;
        if (data === "[DONE]") return;
        const parsed = JSON.parse(data);
        if (parsed.error || parsed.type === "error") throw new Error(`${provider} stream failed. Please retry.`);
        const text = provider === "anthropic"
          ? parsed.type === "content_block_delta" && parsed.delta?.type === "text_delta" ? parsed.delta.text : undefined
          : parsed.choices?.[0]?.delta?.content;
        if (typeof text === "string") yield text;
      }
      if (done) return;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
