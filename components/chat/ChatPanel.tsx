"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Chat } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  Bot,
  Copy,
  Check,
  Sparkles,
  FileText,
  User,
  RotateCcw,
  ChevronDown,
  Menu,
  Search,
  Wand2,
  Loader2,
  Plus,
  Shield,
  Users,
  ChevronsUpDown,
  Settings
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TeamDashboardModal } from "@/components/teams/TeamDashboardModal";
import { Team } from "@/types/team";
import { useRouter } from "next/navigation";

interface Message {
  role: "user" | "assistant";
  content: string;
  id: string;
  createdAt: number;
}

interface ChatPanelProps {
  chat: Chat | null;
  messages: Message[];
  onSendMessage: (message: {
    role: "user" | "assistant";
    content: string;
    id: string;
    createdAt: number;
  }) => void;
  onRetry?: () => void;
  systemPrompt: string;
  onTogglePrompt: () => void;
  onToggleSidebar?: () => void;
  isGuest?: boolean;
  onNewChat?: () => void;
  onLoadPromptFromChat?: (content: string) => void;
  isLoading?: boolean;
  isLayoutLoading?: boolean;
  teamId?: string | null;
  workspaces?: Team[];
  onWorkspaceChange?: (id: string) => void;
  onTeamUpdated?: () => void;
  onTeamDeleted?: () => void;
}

// Heuristic: does this assistant message look like a generated system prompt?
function detectSystemPrompt(content: string): string | null {
  const stripped = content.trim();
  // Must be substantial
  if (stripped.length < 100) return null;
  const lower = stripped.toLowerCase();
  // Strong signals: starts with "you are" persona definition
  const startsWithYouAre = /^you are\b/i.test(stripped);
  // Contains multiple instruction-like lines
  const hasInstructions =
    (
      lower.match(
        /\b(always|never|must|should|do not|don't|your (role|task|job|goal)|you will)\b/g,
      ) ?? []
    ).length >= 2;
  // Looks like a prompt block (has structure)
  const hasStructure = /#{1,3}\s|\*\*[^*]+\*\*|^\d+\.\s|^-\s/m.test(stripped);

  if (startsWithYouAre && (hasInstructions || hasStructure)) {
    return stripped;
  }
  // Also catch: message that is almost entirely a code block containing a prompt
  const codeBlockMatch = stripped.match(/^```[\w]*\n([\s\S]+?)\n```$/);
  if (codeBlockMatch) {
    const inner = codeBlockMatch[1].trim();
    if (/^you are\b/i.test(inner) && inner.length > 100) return inner;
  }
  return null;
}

const STARTER_PROMPTS_WITH_PROMPT = [
  "Make it more concise and remove any redundant instructions",
  "Add few-shot examples to help the AI understand the expected output format",
  "Harden it against prompt injection and jailbreak attempts",
  "Restructure using XML tags for better model comprehension",
];

const STARTER_PROMPTS_NO_PROMPT = [
  "Create a system prompt for a customer support agent for a SaaS product",
  "Generate a coding assistant prompt that enforces TypeScript and React best practices",
  "Build a system prompt for an AI data analyst that outputs structured reports",
  "Create a strict content moderation assistant prompt with clear refusal policies",
];

function CodeBlock({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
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
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/50">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/50 hover:text-accent transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 bg-black/85 m-0">
        <code className="text-zinc-100 font-mono text-xs leading-relaxed whitespace-pre">
          {children}
        </code>
      </pre>
    </div>
  );
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => (
          <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>
        ),
        strong: ({ children }) => (
          <strong className="font-black">{children}</strong>
        ),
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
        ul: ({ children }) => (
          <ul className="list-disc pl-5 space-y-1 mb-3">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal pl-5 space-y-1 mb-3">{children}</ol>
        ),
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-accent pl-4 italic text-foreground/70 my-3">
            {children}
          </blockquote>
        ),
        h1: ({ children }) => (
          <h1 className="font-black font-sans text-xl uppercase tracking-tighter mb-2 mt-4 first:mt-0">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="font-black font-sans text-lg uppercase tracking-tighter mb-2 mt-4 first:mt-0">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="font-black font-sans text-base uppercase tracking-tight mb-1 mt-3 first:mt-0">
            {children}
          </h3>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline decoration-2 hover:decoration-wavy wrap-break-word"
          >
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-3 border-2 border-foreground">
            <table className="text-xs font-mono w-max min-w-full">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => <thead>{children}</thead>,
        tbody: ({ children }) => <tbody>{children}</tbody>,
        th: ({ children }) => (
          <th className="border border-foreground px-3 py-2 bg-foreground text-background font-black uppercase tracking-widest text-left whitespace-nowrap">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border border-foreground px-3 py-2">{children}</td>
        ),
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

export function ChatPanel({
  chat,
  messages,
  onSendMessage,
  onRetry,
  systemPrompt,
  onTogglePrompt,
  onToggleSidebar,
  isGuest,
  onNewChat,
  onLoadPromptFromChat,
  isLoading = false,
  isLayoutLoading = false,
  teamId,
  workspaces = [],
  onWorkspaceChange,
  onTeamUpdated,
  onTeamDeleted,
}: ChatPanelProps) {
  const router = useRouter();
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  // P5: tracks which message id contains a detected system prompt
  const [detectedPromptMsgId, setDetectedPromptMsgId] = useState<string | null>(
    null,
  );
  const [loadedFromChatId, setLoadedFromChatId] = useState<string | null>(null);
  // Refine mode is always on — the chat IS the prompt engineering tool
  const [refineModeOn, setRefineModeOn] = useState(true);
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

  const buildRefineModeSystemPrompt = () => {
    if (!systemPrompt.trim()) {
      return `You are an expert AI prompt engineer. Your job is to help the user create a system prompt for their AI assistant.\n\nRight now there is no system prompt loaded. When the user describes what they want, generate a complete, production-grade system prompt and reply in EXACTLY this format:\n\n[EXPLANATION]\n1-2 sentences explaining what kind of prompt you generated.\n[/EXPLANATION]\n\n[REFINED_PROMPT]\nThe full system prompt here.\n[/REFINED_PROMPT]\n\nFor the system prompt:\n- Start with "You are..." to define the AI's role\n- Include clear behavioral rules\n- Specify output format if relevant\n- Make it robust (no jailbreaks, clear constraints)\n- Return ONLY the format above, nothing else.`;
    }
    return `You are an expert prompt engineer helping the user improve their AI system prompt.\n\nThe user's current system prompt:\n<current_system_prompt>\n${systemPrompt}\n</current_system_prompt>\n\nWhen the user asks you to change, improve, or modify it, reply in EXACTLY this format:\n\n[EXPLANATION]\n1-3 sentences on what you changed and why.\n[/EXPLANATION]\n\n[REFINED_PROMPT]\nThe complete updated system prompt.\n[/REFINED_PROMPT]\n\nIf the user asks a clarifying question or wants to discuss the prompt, answer conversationally — omit the [REFINED_PROMPT] block. Never ask the user to "provide the prompt" — you already have it above.`;
  };

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput !== undefined ? customInput : input.trim();
    if (!textToSend || isTyping) return;
    if (!chat && !isGuest) return;

    const userMessage = {
      role: "user" as const,
      content: textToSend,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };

    if (customInput === undefined) {
      setInput("");
    }
    onSendMessage(userMessage);
    setIsTyping(true);

    const conversationHistory = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const url = isGuest
      ? "/api/guest/stream"
      : `/api/chats/${chat!.id}/messages`;

    const body = isGuest
      ? {
          systemPrompt: refineModeOn
            ? buildRefineModeSystemPrompt()
            : systemPrompt,
          messages: conversationHistory,
          content: userMessage.content,
        }
      : refineModeOn
        ? {
            content: userMessage.content,
            systemPromptOverride: buildRefineModeSystemPrompt(),
            responseFormat: "prompt-refine" as const,
          }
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
                  // In refine mode show only the explanation while streaming
                  const displayContent = refineModeOn
                    ? (assistantContent
                        .match(
                          /\[EXPLANATION\]([\s\S]*?)(\[\/EXPLANATION\]|$)/,
                        )?.[1]
                        ?.trim() ?? assistantContent)
                    : assistantContent;
                  onSendMessage({
                    role: "assistant",
                    content: displayContent,
                    id: "streaming",
                    createdAt: Date.now(),
                  });
                }
              } catch (e) {
                if (
                  e instanceof Error &&
                  e.message !== "Failed to send message"
                )
                  throw e;
              }
            }
          }
          if (done) break;
        }

        const finalId = crypto.randomUUID();

        if (refineModeOn && onLoadPromptFromChat) {
          // Extract explanation and refined prompt from the structured response
          const explanation = assistantContent
            .match(/\[EXPLANATION\]([\s\S]*?)\[\/EXPLANATION\]/)?.[1]
            ?.trim();
          const refined = assistantContent
            .match(/\[REFINED_PROMPT\]([\s\S]*?)\[\/REFINED_PROMPT\]/)?.[1]
            ?.trim();

          const displayContent = explanation
            ? `${explanation}${refined ? "\n\n✓ Panel updated with refined prompt." : ""}`
            : assistantContent;

          onSendMessage({
            role: "assistant" as const,
            content: displayContent,
            id: finalId,
            createdAt: Date.now(),
          });

          if (refined) {
            onLoadPromptFromChat(refined);
          }
        } else {
          onSendMessage({
            role: "assistant" as const,
            content: assistantContent,
            id: finalId,
            createdAt: Date.now(),
          });

          // P5: detect if the AI output looks like a system prompt
          if (onLoadPromptFromChat && detectSystemPrompt(assistantContent)) {
            setDetectedPromptMsgId(finalId);
          }
        }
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
    new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const selectStarter = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  if (isLayoutLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background bg-dots p-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto" />
          <p className="text-sm font-sans font-semibold text-muted-foreground animate-pulse">
            Initializing Chat Studio...
          </p>
        </div>
      </div>
    );
  }

  if (!chat && !isGuest) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background bg-dots p-6">
        <div className="w-full max-w-sm sm:max-w-md p-8 sm:p-10 rounded-2xl bg-card border border-border brutal-shadow flex flex-col gap-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-accent" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-foreground">
              Chat Studio
            </h2>
            <p className="text-sm text-muted-foreground font-sans font-medium">
              Start a new prompt engineering session or select an active sequence from the sidebar.
            </p>
          </div>
          
          <Button
            onClick={() => onNewChat?.()}
            className="bg-accent text-accent-foreground font-sans font-bold text-sm h-12 rounded-xl brutal-shadow-hover hover:bg-accent/90 transition-all flex items-center justify-center gap-2 w-full"
          >
            <Plus className="w-4 h-4" />
            Create New Session
          </Button>

          {/* <system-reminder> block */}
          <div className="text-left bg-background/50 border border-border rounded-xl p-4 space-y-1.5 mt-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-accent uppercase block">
              &lt;system-reminder&gt;
            </span>
            <p className="text-[11px] font-sans font-medium text-muted-foreground leading-relaxed">
              All refined prompts must be compiled and saved inside the right panel workspace to be permanently retained. Offline sequences are cached locally but not synced with the remote registry.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const lastAssistantIndex = messages.reduce(
    (acc, msg, i) => (msg.role === "assistant" ? i : acc),
    -1,
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0 border-x border-border relative">
      {/* Top Header with Workspace Switcher */}
      <div className="h-12 bg-background flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center">
          {/* Mobile Sidebar Toggle */}
          <Button
            onClick={onToggleSidebar}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 mr-2 md:hidden"
          >
            <Menu className="h-4 w-4 text-foreground" />
          </Button>

          {/* Workspace Switcher */}
          {!isGuest && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 px-2 h-8 border border-transparent hover:bg-card hover:shadow-sm transition-all rounded-lg"
                >
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-5 h-5 rounded bg-accent/10 text-accent flex items-center justify-center shrink-0">
                      {teamId ? <Users className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-sans font-bold text-xs truncate">
                      {teamId ? workspaces.find(w => w.id === teamId)?.name : "Personal Node"}
                    </span>
                  </div>
                  <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground shrink-0 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[216px] font-sans rounded-xl border-border bg-card brutal-shadow" align="start">
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-black px-2 py-1.5">
                  Workspaces
                </DropdownMenuLabel>
                <DropdownMenuItem 
                  onClick={() => onWorkspaceChange?.("personal")}
                  className="text-xs font-semibold cursor-pointer flex justify-between items-center rounded-lg px-2 py-2"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                    Personal Node
                  </span>
                  {!teamId && <Check className="w-3.5 h-3.5 text-accent" />}
                </DropdownMenuItem>
                {workspaces.map((w) => (
                  <DropdownMenuItem 
                    key={w.id} 
                    onClick={() => onWorkspaceChange?.(w.id)}
                    className="text-xs font-semibold cursor-pointer flex justify-between items-center rounded-lg px-2 py-2"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="truncate">{w.name}</span>
                    </span>
                    {teamId === w.id && <Check className="w-3.5 h-3.5 text-accent" />}
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator className="bg-border/60" />

                {teamId && (
                  <>
                    <DropdownMenuItem 
                      onClick={() => setShowTeamModal(true)}
                      className="text-xs font-semibold cursor-pointer text-muted-foreground rounded-lg px-2 py-2 focus:text-foreground"
                    >
                      <Settings className="w-3.5 h-3.5 mr-2" />
                      Workspace Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/60" />
                  </>
                )}

                <DropdownMenuItem 
                  onClick={() => router.push("/teams")}
                  className="text-xs font-semibold cursor-pointer text-accent focus:text-accent focus:bg-accent/10 rounded-lg px-2 py-2"
                >
                  <Plus className="w-3.5 h-3.5 mr-2" />
                  Create Workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Global Registry Shortcut inside ChatPanel Header */}
          <Button
            onClick={() => router.push("/discover")}
            variant="ghost"
            size="sm"
            className="h-8 text-[10px] font-sans font-bold text-muted-foreground hover:text-foreground hidden sm:flex"
          >
            <Search className="w-3.5 h-3.5 mr-1.5" />
            Registry
          </Button>
          
          {/* Mobile Prompt Toggle */}
          <Button
            onClick={onTogglePrompt}
            size="sm"
            variant="outline"
            className="h-8 md:hidden text-[10px] font-sans font-bold"
          >
            {systemPrompt ? "System Prompt" : "Setup Prompt"}
          </Button>
        </div>
      </div>

      {/* Guest banner */}
      {isGuest && (
        <div className="px-4 py-3 bg-accent/10 border-b border-accent/20 text-center">
          <p className="text-sm font-sans font-semibold tracking-wide text-foreground">
            GUEST MODE —{" "}
            <a
              href="/auth/login"
              className="underline hover:text-accent/80 transition-colors px-1"
            >
              Sign in to save chats
            </a>
          </p>
        </div>
      )}

      {/* Mobile header (Removed as it is merged into Top Header) */}

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-dots"
      >
        {isLoading ? (
          <div className="max-w-4xl mx-auto space-y-6 py-4 animate-pulse">
            {/* SKELETON 1: User message */}
            <div className="flex gap-3 flex-row-reverse pl-12 md:pl-24">
              <div className="shrink-0 w-9 h-9 rounded-full bg-foreground/15" />
              <div className="p-4 rounded-2xl border border-border bg-foreground/5 brutal-shadow-sm space-y-2 max-w-sm w-full">
                <div className="h-4 bg-foreground/15 w-3/4 rounded-lg" />
                <div className="h-3 bg-foreground/15 w-1/2 rounded-lg" />
              </div>
            </div>

            {/* SKELETON 2: Assistant message */}
            <div className="flex gap-3 flex-row pr-12 md:pr-24">
              <div className="shrink-0 w-9 h-9 rounded-full bg-accent/20 animate-pulse" />
              <div className="p-4 rounded-2xl border border-border bg-card brutal-shadow-sm space-y-3 flex-1">
                <div className="h-4 bg-foreground/15 w-1/4 rounded-lg" />
                <div className="space-y-2">
                  <div className="h-3 bg-foreground/10 w-full rounded-lg" />
                  <div className="h-3 bg-foreground/10 w-5/6 rounded-lg" />
                  <div className="h-3 bg-foreground/10 w-4/6 rounded-lg" />
                </div>
              </div>
            </div>
            
            {/* SKELETON 3: Assistant message 2 */}
            <div className="flex gap-3 flex-row pr-12 md:pr-24">
              <div className="shrink-0 w-9 h-9 rounded-full bg-accent/20 animate-pulse" />
              <div className="p-4 rounded-2xl border border-border bg-card brutal-shadow-sm space-y-3 flex-1">
                <div className="h-4 bg-foreground/15 w-1/3 rounded-lg" />
                <div className="space-y-2">
                  <div className="h-3 bg-foreground/10 w-full rounded-lg" />
                  <div className="h-3 bg-foreground/10 w-2/3 rounded-lg" />
                </div>
              </div>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="min-h-full flex flex-col items-center justify-center text-foreground py-8 px-2">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-accent flex items-center justify-center mb-4 sm:mb-6 brutal-shadow shrink-0">
              <Sparkles className="h-7 w-7 sm:h-10 sm:w-10 text-accent-foreground" />
            </div>
            <p className="text-lg sm:text-xl font-sans font-bold tracking-tight mb-2 text-center">
              Ready to assist
            </p>
            <p className="text-sm font-sans font-medium text-muted-foreground mb-6 sm:mb-10 text-center">
              {systemPrompt
                ? "System prompt loaded — ask me to refine it, or describe changes you want"
                : "Describe what you need and I'll generate a system prompt for you"}
            </p>
            <div className="space-y-3 w-full max-w-lg">
              {(systemPrompt
                ? STARTER_PROMPTS_WITH_PROMPT
                : STARTER_PROMPTS_NO_PROMPT
              ).map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => selectStarter(prompt)}
                  className="block w-full p-4 text-left text-sm font-sans font-medium text-foreground bg-card hover:bg-foreground/5 rounded-xl brutal-shadow-sm-hover transition-all group border border-border"
                >
                  <span className="text-accent group-hover:text-accent/80 mr-2 font-bold">
                    {i + 1}.
                  </span>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6 py-2">
            {systemPrompt && messages.length < 3 && (
              <div className="p-4 bg-foreground/5 rounded-xl border border-border flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-foreground/60 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] font-sans font-bold text-foreground block mb-1">
                    System prompt active
                  </span>
                  <p className="text-xs text-foreground/60 font-mono">
                    {systemPrompt.slice(0, 120)}
                    {systemPrompt.length > 120 ? "…" : ""}
                  </p>
                </div>
              </div>
            )}

            {messages.map((msg, index) => {
              const isStreaming = msg.id === "streaming";
              const isLastAssistant = index === lastAssistantIndex;
              const isUser = msg.role === "user";

              return (
                <div
                  key={msg.id + index}
                  className={`flex gap-3 ${isUser ? "flex-row-reverse pl-12 md:pl-24" : "flex-row pr-12 md:pr-24"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center mt-1 shadow-none ${isUser ? "bg-accent text-accent-foreground" : "bg-card border border-border text-foreground"}`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4 text-current" />
                    ) : (
                      <Bot className="h-4 w-4 text-current" />
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`group relative min-w-0 flex flex-col ${isUser ? "items-end" : "items-start flex-1"}`}
                  >
                    <div
                      className={`px-4 py-3 text-sm leading-relaxed w-full ${
                        isUser
                          ? "bg-accent text-accent-foreground font-sans font-medium rounded-2xl rounded-tr-none shadow-none border-0"
                          : "bg-card text-foreground font-sans rounded-2xl rounded-tl-none border border-border shadow-none"
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap wrap-break-word">
                          {msg.content}
                        </p>
                      ) : (
                        <div className="prose-sm min-w-0">
                          <MarkdownMessage content={msg.content} />
                          {isStreaming && <StreamingCursor />}
                        </div>
                      )}

                      {/* P5: Load into panel banner */}
                      {!isUser &&
                        !isStreaming &&
                        detectedPromptMsgId === msg.id &&
                        onLoadPromptFromChat && (
                          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" />
                              <span className="text-[10px] font-sans font-semibold text-foreground/70">
                                Looks like a system prompt
                              </span>
                            </div>
                            {loadedFromChatId === msg.id ? (
                              <span className="flex items-center gap-1 text-[10px] font-sans font-bold text-accent">
                                <Check className="h-3 w-3" /> Loaded
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  const detected = detectSystemPrompt(
                                    msg.content,
                                  );
                                  if (detected) {
                                    onLoadPromptFromChat(detected);
                                    setLoadedFromChatId(msg.id);
                                    setDetectedPromptMsgId(null);
                                  }
                                }}
                                className="text-[10px] font-sans font-bold rounded-lg px-3 py-1 bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-sm-hover transition-all"
                              >
                                Load into Panel →
                              </button>
                            )}
                          </div>
                        )}
                    </div>

                    {/* Footer row — always visible */}
                    <div
                      className={`flex items-center gap-3 mt-2 px-1 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                    >
                      {!isStreaming && (
                        <span className="text-[10px] font-sans font-semibold text-muted-foreground">
                          {formatTime(msg.createdAt)}
                        </span>
                      )}

                      {/* Copy — assistant only */}
                      {!isUser && !isStreaming && (
                        <button
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          className={`flex items-center gap-1.5 text-[10px] font-sans font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                            copiedId === msg.id
                              ? "bg-accent text-accent-foreground border-accent brutal-shadow-sm"
                              : "border-border bg-card text-foreground/60 hover:text-accent brutal-shadow-sm-hover"
                          }`}
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      )}

                      {/* Retry — last assistant message only */}
                      {!isUser &&
                        !isStreaming &&
                        isLastAssistant &&
                        !isTyping && (
                          <button
                            onClick={() => {
                              const lastUserMsg = [...messages]
                                .reverse()
                                .find((m) => m.role === "user");
                              if (lastUserMsg) {
                                onRetry?.();
                                handleSend(lastUserMsg.content);
                              }
                            }}
                            className="flex items-center gap-1.5 text-[10px] font-sans font-semibold px-2.5 py-1 rounded-lg border border-border bg-card text-foreground/60 hover:text-foreground hover:bg-foreground/5 shadow-none transition-all"
                            title="Retry"
                          >
                            <RotateCcw className="h-3 w-3" /> Retry
                          </button>
                        )}
                    </div>
                  </div>
      {teamId && (
        <TeamDashboardModal
          teamId={teamId}
          isOpen={showTeamModal}
          onClose={() => setShowTeamModal(false)}
          onTeamUpdated={onTeamUpdated}
          onTeamDeleted={onTeamDeleted}
        />
      )}
    </div>
  );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3">
                <div className="shrink-0 w-9 h-9 rounded-full bg-accent flex items-center justify-center mt-1 shadow-none text-accent-foreground">
                  <Bot className="h-4 w-4 text-current" />
                </div>
                <div className="rounded-2xl border border-border px-4 py-3 bg-card shadow-none flex items-center gap-1.5 h-11.5">
                  <span
                    className="w-2 h-2 bg-accent animate-bounce rounded-full"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-2 h-2 bg-foreground/45 animate-bounce rounded-full"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 bg-accent animate-bounce rounded-full"
                    style={{ animationDelay: "300ms" }}
                  />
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
          className="absolute bottom-24 right-6 w-10 h-10 rounded-full border border-border bg-card hover:text-accent transition-all brutal-shadow-hover flex items-center justify-center z-10"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}

      {/* Input area */}
      <div className="bg-gradient-to-t from-background via-background/95 to-transparent pt-6 pb-6 px-4 md:px-6 shrink-0 z-10">
        {/* Mode indicator */}
        {refineModeOn && systemPrompt && (
          <div className="max-w-3xl mx-auto mb-3 flex items-center justify-between gap-2 px-4 py-2 bg-accent/10 border border-accent/25 rounded-xl">
            <div className="flex items-center gap-2">
              <Wand2 className="h-3.5 w-3.5 text-foreground/60 shrink-0" />
              <span className="text-[10px] font-sans font-semibold text-foreground/75">
                Prompt engineering mode — your messages update the right panel
              </span>
            </div>
            <button
              onClick={() => setRefineModeOn(false)}
              className="text-[10px] font-sans font-semibold text-foreground/40 hover:text-foreground transition-colors shrink-0"
            >
              Chat only
            </button>
          </div>
        )}

        <div className="max-w-3xl mx-auto w-full relative">
          <div className="flex items-end w-full border border-border bg-card rounded-2xl p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/40 transition-all duration-200">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                systemPrompt
                  ? "Ask me to refine, improve, or change the system prompt…"
                  : "Describe what you need and I'll generate a system prompt…"
              }
              className="flex-1 resize-none bg-transparent border-0 outline-none focus-visible:ring-0 focus-visible:border-0 p-2 text-sm min-h-[38px] max-h-50 overflow-y-auto"
              rows={1}
              disabled={isTyping}
              style={{ height: "38px" }}
            />
            <Button
              onClick={() => handleSend()}
              size="icon"
              disabled={!input.trim() || isTyping}
              className="rounded-xl border border-border/10 h-9 w-9 bg-accent text-accent-foreground hover:bg-accent/90 transition-all shrink-0 ml-1.5 self-end disabled:opacity-40 disabled:cursor-not-allowed shadow-none"
            >
              <Send className="h-4.5 w-4.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
