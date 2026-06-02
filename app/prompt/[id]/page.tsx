/* eslint-disable @next/next/no-img-element -- User screenshots are stored as data URLs and should render directly. */
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getPromptById, isPromptLikedByUser } from "@/lib/prompts-db";
import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Heart, Copy, Image as ImageIcon } from "lucide-react";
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
  const rawPrompt = await getPromptById(id);
  const session = await auth.api.getSession({ headers: await headers() });
  const currentUserId = session?.user?.id ?? null;

  if (!rawPrompt) {
    notFound();
  }

  // Check if current user liked this prompt
  let liked = false;
  if (currentUserId) {
    liked = await isPromptLikedByUser(id, currentUserId);
  }
  const prompt = { ...rawPrompt, liked };

  const categoryLabel =
    CATEGORIES.find((c) => c.value === prompt.category)?.label ||
    prompt.category;

  return (
    <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        <div className="mb-6 sm:mb-8 border-b-4 border-foreground pb-6 sm:pb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
            {prompt.isOfficial && (
              <Badge
                variant="outline"
                className="font-mono font-bold uppercase tracking-widest text-[10px] border-2 border-foreground text-background bg-foreground rounded-none px-2 sm:px-3 py-1"
              >
                OFFICIAL PROTOCOL
              </Badge>
            )}
            <Badge
              variant="outline"
              className="font-mono font-bold uppercase tracking-widest text-[10px] border-2 border-foreground text-foreground bg-background rounded-none px-2 sm:px-3 py-1"
            >
              {categoryLabel}
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-sans font-black uppercase tracking-tighter mb-4 leading-none text-foreground wrap-break-word">
            {prompt.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest text-foreground/70">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-accent inline-block border border-foreground shrink-0" />
              AUTHOR: {prompt.authorName}
            </span>
            <span className="hidden sm:inline">{`//`}</span>
            <span>
              {new Date(prompt.createdAt)
                .toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                })
                .replace(/\//g, "-")}
            </span>
            <span className="hidden sm:inline">{`//`}</span>
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {prompt.likes} LIKES
            </span>
            <span className="hidden sm:inline">{`//`}</span>
            <span className="flex items-center gap-1.5">
              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {prompt.copyCount} DEPLOYMENTS
            </span>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          {prompt.description && (
            <div className="bg-foreground text-background p-4 sm:p-6 mb-6 sm:mb-8 brutal-shadow">
              <p className="font-sans font-bold text-base sm:text-lg uppercase tracking-wider mb-2 text-background">
                Protocol Overview
              </p>
              <p className="font-mono text-sm sm:text-base leading-relaxed opacity-90">
                {prompt.description}
              </p>
            </div>
          )}

          {prompt.resultImageUrl && (
            <div className="bg-background border-4 border-foreground p-0 mb-6 sm:mb-8 brutal-shadow relative overflow-hidden">
              <div className="border-b-4 border-foreground bg-foreground text-background p-3 sm:p-4 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-accent" />
                <div className="min-w-0">
                  <span className="font-sans font-black text-sm sm:text-lg uppercase tracking-widest truncate block">
                    RESULT_SNAPSHOT.PNG
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-background/60 block">
                    Example result from the author’s project
                  </span>
                </div>
              </div>
              <img
                src={prompt.resultImageUrl}
                alt={
                  prompt.resultImageAlt || `${prompt.title} result screenshot`
                }
                className="w-full max-h-130 object-contain bg-foreground/5"
              />
              <p className="border-t-2 border-foreground p-3 sm:p-4 text-xs font-mono uppercase tracking-widest text-foreground/60">
                {prompt.resultImageAlt ||
                  "No additional screenshot notes provided."}
              </p>
            </div>
          )}

          <div className="bg-background border-4 border-foreground p-0 mb-6 sm:mb-8 brutal-shadow relative">
            <div className="border-b-4 border-foreground bg-accent text-black p-3 sm:p-4 flex justify-between items-center">
              <span className="font-sans font-black text-sm sm:text-lg uppercase tracking-widest truncate">
                SYSTEM_MESSAGE.TXT
              </span>
              <div className="flex gap-2 shrink-0 ml-2">
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-black bg-white" />
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-black bg-black" />
              </div>
            </div>
            <pre className="p-4 sm:p-6 overflow-x-auto text-xs sm:text-sm font-mono text-foreground leading-relaxed whitespace-pre-wrap">
              {prompt.content}
            </pre>
          </div>

          <PromptVariableForm content={prompt.content} />
          <PromptExportTabs content={prompt.content} />
        </div>

        <div className="border-t-4 border-foreground pt-6 sm:pt-8">
          <PromptDetailActions prompt={prompt} currentUserId={currentUserId} />
        </div>
      </div>
    </div>
  );
}
