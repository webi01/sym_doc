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
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done && !buffer) break;

          if (value) {
            buffer += decoder.decode(value, { stream: true });
          }

          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("data: ")) {
              try {
                const data = JSON.parse(trimmedLine.slice(6));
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

          if (done) break;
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
      <div className="flex-1 flex items-center justify-center bg-background bg-dots">
        <div className="text-center max-w-md p-12 border-4 border-foreground bg-background brutal-shadow">
          <Sparkles className="w-16 h-16 mx-auto mb-6 text-accent" />
          <h2 className="text-3xl font-black font-sans uppercase tracking-tighter mb-4 text-foreground">
            Chat Studio
          </h2>
          <p className="text-base text-foreground/80 font-mono font-bold uppercase tracking-widest mb-8">
            Select a session or initialize a new sequence
          </p>
          <Button
            onClick={() => onNewChat?.()}
            className="bg-accent text-black font-sans font-black text-lg h-14 px-8 uppercase tracking-widest rounded-none border-2 border-foreground brutal-shadow-hover hover:bg-white transition-all w-full"
          >
            INITIALIZE SEQUENCE
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0 border-x-2 border-foreground relative">
      {isGuest && (
        <div className="px-4 py-3 bg-accent border-b-4 border-foreground text-center">
          <p className="text-sm font-sans font-bold uppercase tracking-widest text-black">
            UNAUTHORIZED GUEST MODE. {" "}
            <a href="/signin" className="underline decoration-2 hover:bg-black hover:text-accent px-1 transition-colors">INITIATE LOGIN TO SAVE STATE</a>
          </p>
        </div>
      )}
      <div className="md:hidden p-4 border-b-4 border-foreground flex justify-between items-center bg-background">
        <span className="text-lg font-sans font-black uppercase tracking-tighter truncate text-foreground">{chat?.title ?? "New Chat"}</span>
        <Button onClick={onTogglePrompt} size="sm" variant="outline" className="font-sans font-bold uppercase tracking-widest text-xs h-10 border-2 border-foreground rounded-none bg-background hover:bg-foreground hover:text-background brutal-shadow-hover">
          <FileText className="w-4 h-4 mr-2" />
          Prompt
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-dots">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-foreground">
            <Sparkles className="h-16 w-16 mb-6 text-accent" />
            <p className="text-2xl font-sans font-black uppercase tracking-tighter mb-4 text-center">
              INITIATE COMMUNICATION
            </p>
            <p className="text-xs font-mono font-bold uppercase tracking-widest mb-8 opacity-70">
              OR SELECT STANDARD PROTOCOL:
            </p>
            <div className="space-y-4 w-full max-w-lg">
              {STARTER_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => selectStarter(prompt)}
                  className="block w-full p-4 text-left text-sm font-mono font-bold text-foreground bg-background hover:bg-accent hover:text-black border-2 border-foreground brutal-shadow-hover transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {systemPrompt && messages.length < 3 && (
              <div className="mb-6 p-4 bg-background border-4 border-foreground brutal-shadow">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b-2 border-foreground">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-xs font-sans font-black uppercase tracking-widest text-foreground">
                    SYSTEM INSTRUCTION ACTIVE
                  </span>
                </div>
                <p className="text-sm text-foreground/80 font-mono font-bold">
                  {systemPrompt.slice(0, 150)}...
                </p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={msg.id + index}
                className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {msg.role !== "user" && (
                  <div className="flex-shrink-0 w-12 h-12 border-2 border-foreground bg-accent flex items-center justify-center">
                    <Bot className="h-6 w-6 text-black" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] border-2 border-foreground p-4 brutal-shadow-sm ${
                    msg.role === "user"
                      ? "bg-foreground text-background"
                      : "bg-background text-foreground"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`text-sm whitespace-pre-wrap font-mono ${msg.role === "user" ? "font-bold" : ""}`}>
                      {msg.content}
                    </div>
                    {msg.role !== "user" && msg.id !== "streaming" && (
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="flex-shrink-0 border-2 border-foreground p-2 hover:bg-accent hover:text-black transition-colors bg-background text-foreground"
                        title="Copy"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                  {msg.id !== "streaming" && (
                    <p className={`text-[10px] mt-4 pt-2 border-t font-mono font-bold uppercase tracking-widest ${msg.role === "user" ? "border-background/30 text-background/70" : "border-foreground/20 text-foreground/50"}`}>
                      {formatTime(msg.createdAt)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </>
        )}

        {isTyping && (
          <div className="flex gap-4 justify-start">
            <div className="flex-shrink-0 w-12 h-12 border-2 border-foreground bg-accent flex items-center justify-center">
              <Bot className="h-6 w-6 text-black" />
            </div>
            <div className="bg-background border-2 border-foreground p-4 brutal-shadow-sm flex items-center h-[56px]">
              <div className="flex gap-2">
                <span className="w-3 h-3 bg-foreground border border-background animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-3 h-3 bg-foreground border border-background animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-3 h-3 bg-foreground border border-background animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 md:p-6 border-t-4 border-foreground bg-background">
          <div className="flex gap-4 items-end max-w-4xl mx-auto w-full">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="INPUT COMMAND..."
            className="flex-1 resize-none min-h-[56px] max-h-[200px] font-mono font-bold text-sm border-4 border-foreground rounded-none focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm p-4 uppercase"
            rows={1}
            disabled={isTyping}
          />
          <Button
            onClick={handleSend}
            size="icon"
            disabled={!input.trim() || isTyping}
            className="rounded-none border-4 border-foreground h-16 w-16 bg-accent text-black hover:bg-white brutal-shadow-hover transition-all flex-shrink-0"
          >
            <Send className="h-6 w-6" />
          </Button>
        </div>
        <p className="text-[10px] text-foreground/50 mt-4 text-center font-mono font-bold uppercase tracking-widest">
          {!systemPrompt && "SYSTEM TIP: REQUEST SYSTEM PROMPT GENERATION VIA AI"}
        </p>
      </div>
    </div>
  );
}
