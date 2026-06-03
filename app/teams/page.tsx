"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Users, Shield, ArrowRight, X, MessageSquare, TerminalSquare, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Team } from "@/types/team";

function TeamCardSkeleton() {
  return (
    <div className="border border-border bg-card rounded-2xl flex flex-col p-5 brutal-shadow gap-3">
      <Skeleton className="h-6 w-1/2 rounded-lg" />
      <Skeleton className="h-4 w-5/6 rounded-lg" />
      <Skeleton className="h-4 w-2/3 rounded-lg" />
      <div className="border-t border-border pt-4 flex justify-between items-center mt-2">
        <Skeleton className="h-4 w-20 rounded" />
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export default function TeamsPage() {
  const router = useRouter();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create Team Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadTeams = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teams");
      if (res.ok) {
        const data = await res.json();
        setTeams(data);
      } else {
        toast.error("Failed to load teams");
      }
    } catch {
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });

      if (res.ok) {
        const newTeam = await res.json();
        toast.success("Team created successfully!");
        setShowCreateModal(false);
        setName("");
        setDescription("");
        router.push(`/teams/${newTeam.id}`);
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to create team");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 min-h-[calc(100vh-48px)] bg-dots">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-sans font-extrabold tracking-tight text-foreground mb-1">
              Team Workspaces
            </h1>
            <p className="text-sm font-sans font-semibold text-muted-foreground">
              Collaboratively engineer prompts, share AI skills, and manage themes
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-xs h-10 px-5 shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Create Team Workspace
          </Button>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main List Section */}
          <div className="lg:col-span-8 space-y-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <TeamCardSkeleton key={i} />
                ))}
              </div>
            ) : teams.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-border bg-card rounded-2xl px-4 brutal-shadow-sm">
                <Users className="h-12 w-12 mx-auto mb-4 text-foreground/20" />
                <h3 className="font-sans font-bold text-lg mb-2 text-foreground">
                  No Team Workspaces Yet
                </h3>
                <p className="text-xs text-muted-foreground/60 max-w-sm mx-auto mb-6 leading-relaxed">
                  Teams let you organize shared themes of prompts, custom AI skills, and design strategies collaboratively. Create your first workspace to begin.
                </p>
                <Button
                  onClick={() => setShowCreateModal(true)}
                  className="rounded-xl border border-border bg-accent text-accent-foreground hover:bg-accent/90 brutal-shadow-hover transition-all font-sans font-bold text-xs h-11 px-6"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Establish Team
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    className="border border-border bg-card rounded-2xl p-5 flex flex-col brutal-shadow hover:translate-x-[-2px] hover:translate-y-[-2px] hover:brutal-shadow-hover transition-all group"
                  >
                    <h3 className="font-sans font-bold text-lg tracking-tight group-hover:text-accent transition-colors mb-1.5 truncate">
                      {team.name}
                    </h3>
                    <p className="text-xs text-muted-foreground font-sans line-clamp-3 mb-6 flex-1 leading-relaxed">
                      {team.description || "No description provided."}
                    </p>
                    <div className="border-t border-border/60 pt-4 flex justify-between items-center text-[10px] font-sans font-bold text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5 text-accent" />
                        <span>Owner: {team.ownerName}</span>
                      </div>
                      <Link href={`/teams/${team.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl border border-border bg-card hover:bg-foreground/5 font-sans font-bold text-xs h-8 px-3 flex items-center gap-1 brutal-shadow-sm-hover"
                        >
                          Workspace
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar Section */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Operator Telemetry Card */}
            <div className="bg-card border border-border rounded-2xl brutal-shadow p-5 space-y-4">
              <span className="text-[11px] font-sans font-bold tracking-wider text-accent uppercase block border-b border-border pb-2">
                Collaborative Matrix
              </span>
              <p className="text-xs leading-relaxed text-muted-foreground font-sans font-medium">
                Team Workspaces support seamless collaborative editing. Any team member can update shared prompts and AI skills. Updates sync instantly in the Studio for side-by-side evaluation.
              </p>
              <div className="space-y-3 pt-2 text-xs font-sans font-semibold text-foreground/80">
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                  <p>Invite engineers to publish directly to team libraries</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                  <p>Group prompts by product features or theme folders</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                  <p>Define custom markdown-based executable AI Skills</p>
                </div>
              </div>
            </div>

            {/* Diagnostics system info card */}
            <div className="space-y-2.5 font-mono text-xs text-muted-foreground bg-background/40 p-5 rounded-xl border border-border">
              <span className="text-accent font-bold uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                <TerminalSquare className="w-4 h-4" />
                &lt;team-protocol&gt;
              </span>
              <p>• COLLABORATION: ENABLED</p>
              <p>• ADAPTER TYPE: CUSTOM MONGO</p>
              <p>• ROLE POLICIES: ENFORCED</p>
              <p>• ENDPOINT AUTH: VERIFIED</p>
            </div>
          </aside>

        </div>
      </div>

      {/* ── Create Team Modal ─────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <form
            onSubmit={handleCreateTeam}
            className="bg-card border border-border rounded-3xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h3 className="font-bold font-sans tracking-tight text-lg text-foreground">
                Initialize Team Workspace
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-full hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold font-sans tracking-wide text-muted-foreground uppercase block">
                  Team Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Acme Core Engineering"
                  className="font-sans font-medium text-sm border border-border bg-background rounded-xl h-11 focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:border-accent shadow-none"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold font-sans tracking-wide text-muted-foreground uppercase block">
                  Description
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe what shared prompts or skills this team manages..."
                  className="font-sans font-normal text-sm border border-border bg-background rounded-xl min-h-24 focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:border-accent shadow-none resize-none p-3"
                />
              </div>
            </div>
            <div className="p-4 border-t border-border flex justify-end gap-3 bg-muted/20">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                className="font-sans font-semibold text-xs h-10 px-5 rounded-xl border border-border bg-transparent text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all shadow-none"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!name.trim() || submitting}
                className="font-sans font-bold text-xs h-10 px-6 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-all shadow-none disabled:opacity-50"
              >
                Create
              </Button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
