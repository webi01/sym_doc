"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Chat } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Bot, Copy, Check, Sparkles, FileText, User, RotateCcw, ChevronDown, Menu } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
  onToggleSidebar?: () => void;
  isGuest?: boolean;
  onNewChat?: () => void;
}

const STARTER_PROMPTS = [
  "Help me create a system prompt for a customer support agent",
  "Generate a coding assistant prompt with strict formatting rules",
  "Refine this prompt to be more concise and effective",
];

function CodeBlock({ children, className }: { children: React.ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false);
  const language = className?.replace("language-", "") ?? "text";

  const handleCopy = async () => {
    const text = typeof children === "string" ? children : String(children);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 border-2 border-foreground/30 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-foreground/10 border-b border-foreground/20">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/50">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/50 hover:text-accent transition-colors"
        >
          {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 bg-black/85 m-0">
        <code className="text-green-400 font-mono text-xs leading-relaxed whitespace-pre">{children}</code>
      </pre>
    </div>
  );
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
        strong: ({ children }) => <strong className="font-black">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        // pre wraps code blocks — delegate entirely to CodeBlock
        pre: ({ children }) => <>{children}</>,
        code: ({ children, className }) => {
          const isBlock = !!className?.includes("language-");
          if (isBlock) {
            return <CodeBlock className={className}>{children}</CodeBlock>;
          }
          return (
            <code className="bg-foreground/10 text-accent font-mono text-xs px-1.5 py-0.5 border border-foreground/20 wrap-break-word">
              {children}
            </code>
          );
        },
        ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 mb-3">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 mb-3">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-accent pl-4 italic text-foreground/70 my-3">
            {children}
          </blockquote>
        ),
        h1: ({ children }) => <h1 className="font-black font-sans text-xl uppercase tracking-tighter mb-2 mt-4 first:mt-0">{children}</h1>,
        h2: ({ children }) => <h2 className="font-black font-sans text-lg uppercase tracking-tighter mb-2 mt-4 first:mt-0">{children}</h2>,
        h3: ({ children }) => <h3 className="font-black font-sans text-base uppercase tracking-tight mb-1 mt-3 first:mt-0">{children}</h3>,
        a: ({ children, href }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-2 hover:decoration-wavy wrap-break-word">
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-3 border-2 border-foreground">
            <table className="text-xs font-mono w-max min-w-full">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead>{children}</thead>,
        tbody: ({ children }) => <tbody>{children}</tbody>,
        th: ({ children }) => <th className="border border-foreground px-3 py-2 bg-foreground text-background font-black uppercase tracking-widest text-left whitespace-nowrap">{children}</th>,
        td: ({ children }) => <td className="border border-foreground px-3 py-2">{children}</td>,
        hr: () => <hr className="border-foreground/30 my-4" />,
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

function StreamingCursor() {
  return (
    <span className="inline-block w-2 h-4 bg-accent ml-0.5 align-middle animate-pulse" />
  );
}

export function ChatPanel({ chat, messages, onSendMessage, systemPrompt, onTogglePrompt, onToggleSidebar, isGuest, onNewChat }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  };

  useEffect(() => {
    autoResize();
  }, [input]);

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
    const url = isGuest ? "/api/guest/stream" : `/api/chats/${chat!.id}/messages`;
    const body = isGuest
      ? { systemPrompt, messages: conversationHistory, content: userMessage.content }
      : { content: userMessage.content };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done && !buffer) break;

          if (value) buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("data: ")) {
              try {
                const data = JSON.parse(trimmedLine.slice(6));
                if (data.error) throw new Error(data.error);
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

        onSendMessage({
          role: "assistant" as const,
          content: assistantContent,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
        });
      }
    } catch {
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

  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const selectStarter = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  if (!chat && !isGuest) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background bg-dots p-4">
        <div className="text-center w-full max-w-sm sm:max-w-md p-6 sm:p-12 border-4 border-foreground bg-background brutal-shadow">
          <Sparkles className="w-10 h-10 sm:w-16 sm:h-16 mx-auto mb-4 sm:mb-6 text-accent" />
          <h2 className="text-2xl sm:text-3xl font-black font-sans uppercase tracking-tighter mb-3 sm:mb-4 text-foreground">
            Chat Studio
          </h2>
          <p className="text-sm sm:text-base text-foreground/80 font-mono font-bold uppercase tracking-widest mb-6 sm:mb-8">
            Select a session or initialize a new sequence
          </p>
          <Button
            onClick={() => onNewChat?.()}
            className="bg-accent text-black font-sans font-black text-base sm:text-lg h-12 sm:h-14 px-6 sm:px-8 uppercase tracking-widest rounded-none border-2 border-foreground brutal-shadow-hover hover:bg-white transition-all w-full"
          >
            INITIALIZE SEQUENCE
          </Button>
        </div>
      </div>
    );
  }

  const lastAssistantIndex = messages.reduce((acc, msg, i) => msg.role === "assistant" ? i : acc, -1);

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0 border-x-2 border-foreground relative">
      {/* Guest banner */}
      {isGuest && (
        <div className="px-4 py-3 bg-accent border-b-4 border-foreground text-center">
          <p className="text-sm font-sans font-bold uppercase tracking-widest text-black">
            GUEST MODE —{" "}
            <a href="/signin" className="underline decoration-2 hover:bg-black hover:text-accent px-1 transition-colors">
              SIGN IN TO SAVE CHATS
            </a>
          </p>
        </div>
      )}

      {/* Mobile header */}
      <div className="md:hidden px-3 py-2 border-b-4 border-foreground flex items-center gap-2 bg-background">
        {!isGuest && (
          <Button
            onClick={onToggleSidebar}
            size="sm"
            variant="outline"
            className="font-sans font-bold uppercase tracking-widest text-xs h-9 w-9 p-0 border-2 border-foreground rounded-none bg-background hover:bg-foreground hover:text-background brutal-shadow-hover shrink-0"
            aria-label="Open sessions"
          >
            <Menu className="w-4 h-4" />
          </Button>
        )}
        <span className="text-sm font-sans font-black uppercase tracking-tighter truncate text-foreground flex-1 min-w-0">
          {chat?.title ?? "New Chat"}
        </span>
        <Button
          onClick={onTogglePrompt}
          size="sm"
          variant="outline"
          className="font-sans font-bold uppercase tracking-widest text-xs h-9 border-2 border-foreground rounded-none bg-background hover:bg-foreground hover:text-background brutal-shadow-hover shrink-0"
        >
          <FileText className="w-4 h-4 mr-1.5" />
          Prompt
        </Button>
      </div>

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-dots"
      >
        {messages.length === 0 ? (
          <div className="min-h-full flex flex-col items-center justify-center text-foreground py-8 px-2">
            <div className="w-14 h-14 sm:w-20 sm:h-20 border-4 border-foreground bg-accent flex items-center justify-center mb-4 sm:mb-6 brutal-shadow shrink-0">
              <Sparkles className="h-7 w-7 sm:h-10 sm:w-10 text-black" />
            </div>
            <p className="text-xl sm:text-2xl font-sans font-black uppercase tracking-tighter mb-2 text-center">
              Ready to assist
            </p>
            <p className="text-xs font-mono font-bold uppercase tracking-widest mb-6 sm:mb-10 opacity-50 text-center">
              {systemPrompt ? "System prompt active — start the conversation" : "Try one of these starters:"}
            </p>
            <div className="space-y-3 w-full max-w-lg">
              {STARTER_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => selectStarter(prompt)}
                  className="block w-full p-3 sm:p-4 text-left text-sm font-mono font-bold text-foreground bg-background hover:bg-accent hover:text-black border-2 border-foreground brutal-shadow-hover transition-all group"
                >
                  <span className="text-accent group-hover:text-black mr-2 font-black">{i + 1}.</span>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6 py-2">
            {systemPrompt && messages.length < 3 && (
              <div className="p-4 bg-foreground/5 border-2 border-foreground/20 flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-foreground/60 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[10px] font-sans font-black uppercase tracking-widest text-foreground block mb-1">
                    System prompt active
                  </span>
                  <p className="text-xs text-foreground/60 font-mono">
                    {systemPrompt.slice(0, 120)}{systemPrompt.length > 120 ? "…" : ""}
                  </p>
                </div>
              </div>
            )}

            {messages.map((msg, index) => {
              const isStreaming = msg.id === "streaming";
              const isLastAssistant = index === lastAssistantIndex;
              const isUser = msg.role === "user";

              return (
                <div key={msg.id + index} className={`flex gap-3 ${isUser ? "flex-row-reverse pl-12 md:pl-24" : "flex-row pr-12 md:pr-24"}`}>
                  {/* Avatar */}
                  <div className={`shrink-0 w-9 h-9 border-2 border-foreground flex items-center justify-center mt-1 ${isUser ? "bg-foreground" : "bg-accent"}`}>
                    {isUser
                      ? <User className="h-4 w-4 text-background" />
                      : <Bot className="h-4 w-4 text-black" />
                    }
                  </div>

                  {/* Bubble */}
                  <div className={`group relative min-w-0 flex flex-col ${isUser ? "items-end" : "items-start flex-1"}`}>
                    <div
                      className={`border-2 border-foreground px-4 py-3 brutal-shadow-sm text-sm leading-relaxed w-full ${
                        isUser
                          ? "bg-foreground text-background font-mono font-bold"
                          : "bg-background text-foreground"
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap wrap-break-word">{msg.content}</p>
                      ) : (
                        <div className="font-mono prose-sm min-w-0">
                          <MarkdownMessage content={msg.content} />
                          {isStreaming && <StreamingCursor />}
                        </div>
                      )}
                    </div>

                    {/* Footer row — always visible */}
                    <div className={`flex items-center gap-3 mt-2 px-1 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                      {!isStreaming && (
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/35">
                          {formatTime(msg.createdAt)}
                        </span>
                      )}

                      {/* Copy — assistant only */}
                      {!isUser && !isStreaming && (
                        <button
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          className={`flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-1 border transition-all ${
                            copiedId === msg.id
                              ? "border-accent bg-accent text-black"
                              : "border-foreground/30 bg-foreground/5 text-foreground/60 hover:border-accent hover:text-accent hover:bg-accent/10"
                          }`}
                          title="Copy response"
                        >
                          {copiedId === msg.id
                            ? <><Check className="h-3 w-3" /> Copied</>
                            : <><Copy className="h-3 w-3" /> Copy</>}
                        </button>
                      )}

                      {/* Retry — last assistant message only */}
                      {!isUser && !isStreaming && isLastAssistant && !isTyping && (
                        <button
                          onClick={() => {
                            const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
                            if (lastUserMsg) {
                              setInput(lastUserMsg.content);
                              textareaRef.current?.focus();
                            }
                          }}
                          className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-1 border border-foreground/30 bg-foreground/5 text-foreground/60 hover:border-foreground hover:text-foreground hover:bg-foreground/10 transition-all"
                          title="Retry"
                        >
                          <RotateCcw className="h-3 w-3" /> Retry
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3">
                <div className="shrink-0 w-9 h-9 border-2 border-foreground bg-accent flex items-center justify-center mt-1">
                  <Bot className="h-4 w-4 text-black" />
                </div>
                <div className="border-2 border-foreground px-4 py-3 bg-background brutal-shadow-sm flex items-center gap-1.5 h-11.5">
                  <span className="w-2 h-2 bg-accent animate-bounce rounded-none" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-foreground animate-bounce rounded-none" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-accent animate-bounce rounded-none" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-24 right-6 w-10 h-10 border-2 border-foreground bg-background hover:bg-accent hover:text-black transition-all brutal-shadow flex items-center justify-center z-10"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}

      {/* Input area */}
      <div className="p-4 md:p-5 border-t-4 border-foreground bg-background">
        <div className="flex gap-3 items-end max-w-3xl mx-auto w-full">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message… (Enter to send, Shift+Enter for new line)"
              className="w-full resize-none min-h-13 max-h-50 font-mono font-bold text-sm border-2 border-foreground rounded-none focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm px-4 py-3 overflow-y-auto transition-all"
              rows={1}
              disabled={isTyping}
              style={{ height: "52px" }}
            />
          </div>
          <Button
            onClick={handleSend}
            size="icon"
            disabled={!input.trim() || isTyping}
            className="rounded-none border-2 border-foreground h-13 w-13 bg-accent text-black hover:bg-foreground hover:text-background brutal-shadow-hover transition-all shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
        <p className="text-[10px] text-foreground/30 mt-2 text-center font-mono font-bold uppercase tracking-widest">
          {systemPrompt
            ? `System prompt active · ${systemPrompt.length} chars`
            : "No system prompt — set one in the right panel"}
        </p>
      </div>
    </div>
  );
}
