"use client";

import { useState, useRef, useEffect } from "react";
import { Chat } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Bot, Copy, Check, Sparkles, FileText } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  id: string;
  createdAt: number;
}

interface ChatPanelProps {
  chat: Chat | null;
  messages: Message[];
  onSendMessage: (message: { role: "user" | "assistant"; content: string; id: string; createdAt: number }) => void;
  systemPrompt: string;
  onTogglePrompt: () => void;
  isGuest?: boolean;
  onNewChat?: () => void;
}

const STARTER_PROMPTS = [
  "Help me create a system prompt for a customer support agent",
  "Generate a coding assistant prompt with strict formatting rules",
  "Refine this prompt to be more concise",
];

export function ChatPanel({ chat, messages, onSendMessage, systemPrompt, onTogglePrompt, isGuest, onNewChat }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    if (!chat && !isGuest) return;

    const userMessage = {
      role: "user" as const,
      content: input.trim(),
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };

    setInput("");
    onSendMessage(userMessage);
    setIsTyping(true);

    const conversationHistory = messages.map((m) => ({ role: m.role, content: m.content }));
    const url = isGuest
      ? "/api/guest/stream"
      : `/api/chats/${chat!.id}/messages`;
    const body = isGuest
      ? { systemPrompt, messages: conversationHistory, content: userMessage.content }
      : { content: userMessage.content };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.error) {
                  throw new Error(data.error);
                }
                if (data.content) {
                  assistantContent += data.content;
                  onSendMessage({
                    role: "assistant",
                    content: assistantContent,
                    id: "streaming",
                    createdAt: Date.now(),
                  });
                }
              } catch (e) {
                if (e instanceof Error && e.message !== "Failed to send message") throw e;
              }
            }
          }
        }

        const assistantMessage = {
          role: "assistant" as const,
          content: assistantContent,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
        };

        onSendMessage(assistantMessage);
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      onSendMessage({
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        id: crypto.randomUUID(),
        createdAt: Date.now(),
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const selectStarter = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  if (!chat && !isGuest) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center max-w-md">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-accent" />
          <h2 className="text-xl font-bold font-mono mb-2">Chat Studio</h2>
          <p className="text-sm text-muted-foreground font-mono mb-6">
            Select a chat from the sidebar or start a new one to begin
          </p>
          <Button
            onClick={() => onNewChat?.()}
            className="bg-accent text-accent-foreground font-mono rounded-none"
          >
            Start New Chat
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0">
      {isGuest && (
        <div className="px-4 py-2 bg-accent/10 border-b border-accent/30 text-center">
          <p className="text-xs font-mono text-foreground">
            Sign in to save your chats and prompts.{" "}
            <a href="/signin" className="underline text-accent hover:no-underline">Sign in</a>
          </p>
        </div>
      )}
      <div className="md:hidden p-2 border-b border-border flex justify-between items-center">
        <span className="text-sm font-mono truncate">{chat?.title ?? "New Chat"}</span>
        <Button onClick={onTogglePrompt} size="sm" variant="outline" className="font-mono rounded-none">
          <FileText className="w-4 h-4 mr-1" />
          Prompt
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
            <Sparkles className="h-12 w-12 mb-4 text-accent" />
            <p className="text-sm font-mono mb-2">Start a conversation</p>
            <p className="text-xs font-mono mb-6">or choose a starter prompt:</p>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => selectStarter(prompt)}
                  className="block w-full max-w-sm p-3 text-left text-xs font-mono bg-muted/50 hover:bg-accent/10 border border-border hover:border-accent/50 rounded-none transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {systemPrompt && messages.length < 3 && (
              <div className="mb-4 p-3 bg-accent/10 border border-accent/30 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-3 w-3 text-accent" />
                  <span className="text-xs font-mono text-accent">System Prompt Active</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono line-clamp-2">
                  {systemPrompt.slice(0, 150)}...
                </p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={msg.id + index}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {msg.role !== "user" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-accent" />
                  </div>
                )}
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className={`text-sm whitespace-pre-wrap font-mono ${msg.role === "user" ? "text-accent-foreground" : ""}`}>
                      {msg.content}
                    </div>
                    {msg.role !== "user" && msg.id !== "streaming" && (
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
                        title="Copy"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  {msg.id !== "streaming" && (
                    <p className={`text-xs mt-2 ${msg.role === "user" ? "text-accent-foreground/60" : "text-muted-foreground"}`}>
                      {formatTime(msg.createdAt)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </>
        )}

        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
              <Bot className="h-4 w-4 text-accent" />
            </div>
            <div className="bg-muted rounded-lg p-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What would you like to build?"
            className="flex-1 resize-none min-h-[44px] max-h-[200px] font-mono text-sm"
            rows={1}
            disabled={isTyping}
          />
          <Button
            onClick={handleSend}
            size="icon"
            disabled={!input.trim() || isTyping}
            className="rounded-none"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center font-mono">
          {!systemPrompt && "Tip: Ask me to generate a system prompt for your use case"}
        </p>
      </div>
    </div>
  );
}
