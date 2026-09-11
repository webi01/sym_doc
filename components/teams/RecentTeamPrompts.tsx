import { useState, useEffect } from "react";
import Link from "next/link";
import { Folder, Clock, ChevronRight } from "lucide-react";
import { Prompt } from "@/types/prompt";

interface RecentTeamPromptsProps {
  teams: { id: string; name: string }[];
}

export function RecentTeamPrompts({ teams }: RecentTeamPromptsProps) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecentPrompts() {
      if (teams.length === 0) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        // Fetch recent prompts for all teams the user is part of
        // We can use the existing /api/prompts endpoint, we just need to pass multiple teamIds, 
        // but since our API currently only takes one teamId, we'll fetch them individually and merge.
        // A better approach in a real app would be extending the API to accept multiple teamIds.
        
        const fetchPromises = teams.map(team => 
          fetch(`/api/prompts?teamId=${team.id}&limit=3`).then(res => res.ok ? res.json() : { prompts: [] })
        );
        
        const results = await Promise.all(fetchPromises);
        let allPrompts: (Prompt & { teamName?: string })[] = [];
        
        results.forEach((res, index) => {
          if (res.prompts && res.prompts.length > 0) {
            const promptsWithTeam = res.prompts.map((p: Prompt) => ({
              ...p,
              teamName: teams[index].name
            }));
            allPrompts = [...allPrompts, ...promptsWithTeam];
          }
        });
        
        // Sort by newest and take top 5
        allPrompts.sort((a, b) => b.createdAt - a.createdAt);
        setPrompts(allPrompts.slice(0, 5));
      } catch (error) {
        console.error("Failed to load recent team prompts:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRecentPrompts();
  }, [teams]);

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 mb-8 animate-pulse">
        <div className="h-6 w-48 bg-muted/50 rounded mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-muted/20 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (prompts.length === 0) {
    return null; // Don't show the section if no prompts exist
  }

  return (
    <div className="mb-10">
      <h2 className="text-sm font-sans font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Recent Team Activity
      </h2>
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="divide-y divide-border">
          {prompts.map((prompt) => (
            <Link 
              key={prompt.id} 
              href={`/teams/${prompt.teamId}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-muted/10 transition-colors gap-3"
            >
              <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <Folder className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-sans font-bold text-sm text-foreground truncate">
                      {prompt.title}
                    </h3>
                    <span className="shrink-0 text-[10px] uppercase tracking-wider font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                      {(prompt as Prompt & { teamName?: string }).teamName}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    Updated by {prompt.authorName} • {new Date(prompt.updatedAt || prompt.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end sm:shrink-0 text-xs font-bold text-muted-foreground group-hover:text-accent transition-colors">
                View Prompt <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
