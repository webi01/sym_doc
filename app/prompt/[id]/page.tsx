import { canReadPrompt, forViewer } from "@/lib/prompt-access";
/* eslint-disable @next/next/no-img-element -- User screenshots are served by our own API and may be private. */
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getPromptById, isPromptLikedByUser } from "@/lib/prompts-db";
import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Heart, Copy, Image as ImageIcon, Calendar, User, Code2 } from "lucide-react";
import { CATEGORIES } from "@/types/prompt";
import { PromptDetailActions } from "@/components/prompts/PromptDetailActions";
import { PromptVariableForm } from "@/components/prompts/PromptVariableForm";
import { PromptExportTabs } from "@/components/prompts/PromptExportTabs";

interface PromptDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PromptDetailPage({
  params,
}: PromptDetailPageProps) {
  const { id } = await params;
  const requestHeaders = await headers();
  const [rawPrompt, session] = await Promise.all([
    getPromptById(id),
    auth.api.getSession({ headers: requestHeaders }),
  ]);
  const currentUserId = session?.user?.id ?? null;

  if (!rawPrompt || !canReadPrompt(rawPrompt, currentUserId)) {
    notFound();
  }

  // Check if current user liked this prompt
  let liked = false;
  if (currentUserId) {
    liked = await isPromptLikedByUser(id, currentUserId);
  }
  // The screenshot can be megabytes, so it is loaded by URL instead of being part of the page.
  const hasResultImage = !!rawPrompt.resultImageUrl;
  const prompt = { ...forViewer(rawPrompt, currentUserId), liked, resultImageUrl: undefined };

  const categoryLabel =
    CATEGORIES.find((c) => c.value === prompt.category)?.label ||
    prompt.category;

  return (
    <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots pb-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 sm:pt-10">
        
        {/* Top Header Section */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {prompt.isOfficial && (
              <Badge
                variant="outline"
                className="font-sans font-bold text-[10px] bg-primary text-primary-foreground border border-transparent rounded-full px-2.5 py-1"
              >
                OFFICIAL
              </Badge>
            )}
            <Badge
              variant="outline"
              className="font-sans font-bold text-[10px] border border-border bg-card/45 text-foreground rounded-full px-2.5 py-1"
            >
              {categoryLabel}
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-extrabold tracking-tight mb-6 text-foreground break-words max-w-4xl">
            {prompt.title}
          </h1>
        </div>

        {/* Main Two-Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Column (Canvas) */}
          <div className="flex-1 w-full min-w-0 space-y-8">
            
            {/* Overview Box */}
            {prompt.description && (
              <div className="bg-card border border-border p-5 sm:p-6 rounded-2xl">
                <p className="font-sans font-bold text-base sm:text-lg mb-2 text-foreground">
                  Overview
                </p>
                <p className="font-sans text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {prompt.description}
                </p>
              </div>
            )}

            {/* Main Prompt Block */}
            <div className="bg-card border border-border rounded-2xl relative overflow-hidden">
              <div className="border-b border-border bg-muted/40 p-4 flex justify-between items-center">
                <div className="flex items-center gap-2 text-foreground font-sans font-bold text-sm sm:text-base">
                  <Code2 className="w-4 h-4 text-accent" />
                  {prompt.type === "ai-skill" ? "Skill" : "System prompt"}
                </div>
                <div className="flex gap-1.5 shrink-0 ml-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  <div className="w-2.5 h-2.5 rounded-full bg-accent/80" />
                </div>
              </div>
              <pre className="p-4 sm:p-6 overflow-x-auto text-xs sm:text-sm font-mono text-foreground leading-relaxed whitespace-pre-wrap selection:bg-primary/20 selection:text-foreground">
                {prompt.content}
              </pre>
            </div>

            {/* Variable Playground */}
            <PromptVariableForm content={prompt.content} />
          </div>

          {/* Right Column (Inspector/Sticky Sidebar) */}
          <div className="w-full lg:w-[380px] shrink-0 space-y-6 lg:sticky lg:top-24">
            
            {/* Primary Actions Block */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm">
              <PromptDetailActions prompt={prompt} currentUserId={currentUserId} />
            </div>

            {/* Stats & Meta Information Grid */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-muted-foreground mb-4">
                Metadata
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <User className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Author</span>
                  </div>
                  <p className="text-sm font-sans font-semibold text-foreground truncate" title={prompt.authorName}>
                    {prompt.authorName}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Date</span>
                  </div>
                  <p className="text-sm font-sans font-semibold text-foreground">
                    {new Date(prompt.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Heart className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Likes</span>
                  </div>
                  <p className="text-sm font-sans font-semibold text-foreground">
                    {prompt.likes.toLocaleString()}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Copy className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Copies</span>
                  </div>
                  <p className="text-sm font-sans font-semibold text-foreground">
                    {prompt.copyCount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Optional Result Preview Thumbnail */}
            {hasResultImage && (
              <div className="bg-card border border-border rounded-2xl overflow-hidden group">
                <div className="border-b border-border bg-muted/40 px-4 py-3 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  <span className="font-sans font-bold text-xs uppercase tracking-wider text-foreground">
                    Result Preview
                  </span>
                </div>
                <div className="relative aspect-video bg-foreground/5 p-2">
                  <img
                    src={`/api/prompts/${prompt.id}/image?v=${prompt.updatedAt}`}
                    loading="lazy"
                    alt={prompt.resultImageAlt || `${prompt.title} result screenshot`}
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-lighten"
                  />
                  <div className="absolute inset-0 bg-background/0 group-hover:bg-background/10 transition-colors pointer-events-none" />
                </div>
                {prompt.resultImageAlt && (
                  <p className="p-3 text-[10px] font-sans font-medium text-muted-foreground bg-muted/20 border-t border-border line-clamp-2">
                    {prompt.resultImageAlt}
                  </p>
                )}
              </div>
            )}

            {/* SDK Snippets Box */}
            <div className="pt-2">
              <PromptExportTabs content={prompt.content} />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
