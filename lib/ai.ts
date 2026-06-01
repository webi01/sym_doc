import { GoogleGenAI } from "@google/genai";

export interface AIStreamResponse {
  content: string;
  done: boolean;
}

export async function* streamAIResponse(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  userMessage: string,
  customKeys?: { openaiKey?: string; anthropicKey?: string; geminiKey?: string; preferredModel?: string }
): AsyncGenerator<string, void, unknown> {
  let apiKey = process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY;
  let isGemini = !!process.env.GEMINI_API_KEY;
  let isAnthropic = !isGemini && !!process.env.ANTHROPIC_API_KEY;
  let model = process.env.AI_MODEL || (isGemini ? "gemini-2.5-flash" : isAnthropic ? "claude-3-5-sonnet-20241022" : "gpt-4o");

  if (customKeys) {
    const isPreferredGemini = customKeys.preferredModel?.startsWith("gemini");
    const isPreferredAnthropic = customKeys.preferredModel?.startsWith("claude");
    
    if (isPreferredGemini && customKeys.geminiKey) {
      apiKey = customKeys.geminiKey;
      isGemini = true;
      isAnthropic = false;
      model = customKeys.preferredModel || "gemini-2.5-flash";
    } else if (isPreferredAnthropic && customKeys.anthropicKey) {
      apiKey = customKeys.anthropicKey;
      isAnthropic = true;
      isGemini = false;
      model = customKeys.preferredModel || "claude-3-5-sonnet-20241022";
    } else if (!isPreferredGemini && !isPreferredAnthropic && customKeys.openaiKey) {
      apiKey = customKeys.openaiKey;
      isAnthropic = false;
      isGemini = false;
      model = customKeys.preferredModel || "gpt-4o";
    } else if (customKeys.geminiKey) {
      apiKey = customKeys.geminiKey;
      isGemini = true;
      isAnthropic = false;
      model = customKeys.preferredModel || "gemini-2.5-flash";
    } else if (customKeys.openaiKey) {
      apiKey = customKeys.openaiKey;
      isAnthropic = false;
      isGemini = false;
      model = customKeys.preferredModel || "gpt-4o";
    } else if (customKeys.anthropicKey) {
      apiKey = customKeys.anthropicKey;
      isAnthropic = true;
      isGemini = false;
      model = customKeys.preferredModel || "claude-3-5-sonnet-20241022";
    }
  }

  if (!apiKey) {
    throw new Error("No AI API key configured. Please set GEMINI_API_KEY, ANTHROPIC_API_KEY or OPENAI_API_KEY, or configure your personal API key in Settings.");
  }

  const allMessages = [
    { role: "system" as const, content: systemPrompt },
    ...messages,
    { role: "user" as const, content: userMessage },
  ];

  if (isGemini) {
    const ai = new GoogleGenAI({ apiKey });
    
    // Map roles: 'user' -> 'user', 'assistant' -> 'model'
    const chatHistory = messages.map((m) => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.content }],
    }));

    // Add user's message
    chatHistory.push({
      role: "user" as const,
      parts: [{ text: userMessage }],
    });

    const responseStream = await ai.models.generateContentStream({
      model: model || "gemini-2.5-flash",
      contents: chatHistory,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } else if (isAnthropic) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        messages: allMessages.filter((m) => m.role !== "system"),
        system: systemPrompt,
        stream: true,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API error: ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Failed to read response stream");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") {
              return;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.type === "content_block_delta" && parsed.delta.type === "text_delta") {
                yield parsed.delta.text;
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } else {
    // OpenAI format
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: allMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Failed to read response stream");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") {
              return;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices?.[0]?.delta?.content) {
                yield parsed.choices[0].delta.content;
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

export async function generateAIResponse(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  userMessage: string
): Promise<string> {
  let fullContent = "";
  for await (const chunk of streamAIResponse(systemPrompt, messages, userMessage)) {
    fullContent += chunk;
  }
  return fullContent;
}
