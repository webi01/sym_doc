import Link from "next/link";
import { notFound } from "next/navigation";
import { getPromptById } from "@/lib/prompts-db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Copy, Check, Flag, MessageSquare, Edit, Trash2 } from "lucide-react";
import { CATEGORIES } from "@/types/prompt";

interface PromptDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PromptDetailPage({ params }: PromptDetailPageProps) {
  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  const categoryLabel = CATEGORIES.find((c) => c.value === prompt.category)?.label || prompt.category;

  return (
    <div className="flex-1 overflow-auto bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            {prompt.isOfficial && (
              <Badge variant="outline" className="font-mono border-accent text-accent">
                Official
              </Badge>
            )}
            <Badge variant="outline" className="font-mono">
              {categoryLabel}
            </Badge>
          </div>
          
          <h1 className="text-3xl font-bold font-mono mb-2">{prompt.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground font-mono">
            <span>by {prompt.authorName}</span>
            <span>·</span>
            <span>{new Date(prompt.createdAt).toLocaleDateString()}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4" />
              {prompt.likes}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Copy className="w-4 h-4" />
              {prompt.copyCount}
            </span>
          </div>
        </div>

        <div className="prose dark:prose-invert max-w-none mb-6">
          {prompt.description && (
            <p className="text-muted-foreground font-mono mb-6">{prompt.description}</p>
          )}
          
          <pre className="bg-card border border-border p-4 rounded-none overflow-x-auto text-sm font-mono">
            {prompt.content}
          </pre>
        </div>

        <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
          <Link href={`/chat?promptId=${prompt.id}`}>
            <Button className="bg-accent text-accent-foreground font-mono rounded-none">
              <MessageSquare className="w-4 h-4 mr-2" />
              Refine in Chat
            </Button>
          </Link>
          
          <Button
            variant="outline"
            className="font-mono rounded-none"
            onClick={async () => {
              await navigator.clipboard.writeText(prompt.content);
            }}
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Prompt
          </Button>

          <Button variant="outline" className="font-mono rounded-none">
            <Heart className="w-4 h-4 mr-2" />
            Like
          </Button>

          <Button variant="outline" className="font-mono rounded-none">
            <Flag className="w-4 h-4 mr-2" />
            Report
          </Button>
        </div>
      </div>
    </div>
  );
}
