"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Users, ArrowRight, Folder } from "lucide-react";
import { toast } from "sonner";
import { RecentTeamPrompts } from "@/components/teams/RecentTeamPrompts";

interface Team {
  id: string;
  name: string;
  description: string;
  ownerId: string;
}

export default function TeamsHubPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDesc, setNewTeamDesc] = useState("");

  const loadTeams = async () => {
    try {
      const res = await fetch("/api/teams");
      if (res.ok) {
        const data = await res.json();
        setTeams(data);
      }
    } catch {
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      toast.error("Team name is required");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTeamName, description: newTeamDesc }),
      });

      if (res.ok) {
        toast.success("Team created successfully");
        setShowCreateForm(false);
        setNewTeamName("");
        setNewTeamDesc("");
        loadTeams();
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to create team");
      }
    } catch {
      toast.error("Failed to create team");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-dots pt-16">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 pt-8 pb-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-foreground">
              Teams
            </h1>
            <p className="text-xs font-sans font-medium text-muted-foreground mt-0.5">
              Collaborate on shared system prompts and workspaces
            </p>
          </div>
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="w-full sm:w-auto rounded-xl border border-border bg-primary text-primary-foreground hover:bg-primary/90 transition-all font-sans font-bold text-xs h-10 px-4"
          >
            {showCreateForm ? "Cancel" : (
              <>
                <Plus className="w-4 h-4 mr-1.5" />
                New Team
              </>
            )}
          </Button>
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreateTeam} className="bg-card border border-border rounded-2xl p-6 mb-8 max-w-md animate-in fade-in slide-in-from-top-4">
            <h3 className="font-sans font-bold text-sm mb-4">Create a New Team</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold mb-1 block">Team Name</label>
                <Input
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g., Engineering, Marketing"
                  className="h-10 text-sm bg-background"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Description (Optional)</label>
                <Input
                  value={newTeamDesc}
                  onChange={(e) => setNewTeamDesc(e.target.value)}
                  placeholder="What is this team for?"
                  className="h-10 text-sm bg-background"
                />
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create Team"}
              </Button>
            </div>
          </form>
        )}

        {!loading && teams.length > 0 && (
          <RecentTeamPrompts teams={teams.map(t => ({ id: t.id, name: t.name }))} />
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-card border border-border rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-2xl">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-sans font-bold text-lg mb-2">No teams yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              Create a team to start collaborating on prompts with your colleagues.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>Create your first team</Button>
          </div>
        ) : (
          <div>
            <h2 className="text-sm font-sans font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Your Workspaces
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {teams.map((team) => (
                <Link key={team.id} href={`/teams/${team.id}`}>
                  <div className="bg-card border border-border hover:border-accent hover:shadow-sm transition-all rounded-2xl p-5 h-full flex flex-col group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-bl-[100px] -z-10 group-hover:bg-accent/10 transition-colors" />
                    
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-foreground/5 flex items-center justify-center text-foreground group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                        <Folder className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-sans font-bold text-lg truncate">{team.name}</h3>
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mb-4 line-clamp-2 flex-1">
                      {team.description || "No description provided."}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs font-semibold text-accent mt-auto border-t border-border pt-4">
                      <span>Open Workspace</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}