import { BrandMark } from "@/components/BrandMark";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPrompts } from "@/lib/prompts-db";
import { ImproveStudio } from "@/components/improve/ImproveStudio";
import type { Prompt } from "@/types/prompt";

export const dynamic = "force-dynamic";

function Examples({ title, href, prompts }: { title: string; href: string; prompts: Prompt[] }) {
  if (prompts.length === 0) return null;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-16">
      <div className="flex items-end justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 shrink-0">
          See all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {prompts.map((prompt) => (
          <Link
            key={prompt.id}
            href={`/prompt/${prompt.id}`}
            className="rounded-xl border border-border bg-card p-5 hover:border-foreground/30 transition-colors"
          >
            <p className="text-xs text-muted-foreground mb-2">{prompt.type === "ai-skill" ? "Skill" : "System prompt"}</p>
            <h3 className="font-semibold tracking-tight mb-1">{prompt.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{prompt.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ promptId?: string | string[] }> }) {
  const [{ promptId }, official, community] = await Promise.all([
    searchParams,
    getPrompts({ tab: "official", sort: "copies", limit: 4 }),
    getPrompts({ tab: "community", sort: "newest", limit: 4 }),
  ]);

  return (
    <div className="flex-1 bg-background text-foreground w-full">
      <ImproveStudio promptId={typeof promptId === "string" ? promptId : undefined}>
        <Examples title="Start from an example" href="/discover" prompts={official.prompts} />
        <Examples title="New from the community" href="/discover?tab=community" prompts={community.prompts} />
        <footer className="border-t border-border">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <BrandMark decorative className="size-5" /> SYMDOC
            </span>
            <nav className="flex flex-wrap gap-5">
              <Link href="/chat" className="hover:text-foreground">Studio</Link>
              <Link href="/discover" className="hover:text-foreground">Registry</Link>
              <Link href="/about" className="hover:text-foreground">About</Link>
              <Link href="/support" className="hover:text-foreground">Support</Link>
            </nav>
          </div>
        </footer>
      </ImproveStudio>
    </div>
  );
}
