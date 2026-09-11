"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { PromptCard } from "@/components/prompts/PromptCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Prompt } from "@/types/prompt";
import { ArrowLeft, Plus, Settings, Users, Folder, Trash, Shield, User } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface TeamMember {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: "owner" | "admin" | "member" | "viewer";
  joinedAt: number;
}

interface Team {
  id: string;
  name: string;
  description: string;
  userRole: "owner" | "admin" | "member" | "viewer";
}

export default function TeamDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const [team, setTeam] = useState<Team | null>(null);
  const [activeTab, setActiveTab] = useState<"prompts" | "members" | "settings">("prompts");
  
  // Prompts Tab State
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loadingPrompts, setLoadingPrompts] = useState(true);

  // Members Tab State
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("member");
  const [addingMember, setAddingMember] = useState(false);

  // Settings Tab State
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    loadTeamInfo();
  }, [id]);

  useEffect(() => {
    if (!team) return;
    if (activeTab === "prompts") loadPrompts();
    if (activeTab === "members") loadMembers();
  }, [activeTab, team]);

  const loadTeamInfo = async () => {
    try {
      const res = await fetch(`/api/teams/${id}`);
      if (res.ok) {
        const data = await res.json();
        setTeam(data);
        setEditName(data.name);
        setEditDesc(data.description);
      } else {
        router.push("/teams");
        toast.error("Team not found or access denied");
      }
    } catch {
      toast.error("Failed to load team");
    }
  };

  const loadPrompts = async () => {
    setLoadingPrompts(true);
    try {
      const res = await fetch(`/api/prompts?teamId=${id}&limit=50`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts || []);
      }
    } catch {
      toast.error("Failed to load team prompts");
    } finally {
      setLoadingPrompts(false);
    }
  };

  const loadMembers = async () => {
    setLoadingMembers(true);
    try {
      const res = await fetch(`/api/teams/${id}/members`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch {
      toast.error("Failed to load members");
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;

    setAddingMember(true);
    try {
      const res = await fetch(`/api/teams/${id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newMemberEmail, role: newMemberRole }),
      });

      if (res.ok) {
        toast.success("Member added successfully");
        setNewMemberEmail("");
        loadMembers();
      } else {
        const error = await res.json();
        // Friendly message for non-registered users
        if (error.error?.includes("not registered")) {
          toast.error("User must sign up on SymDoc first before being invited.");
        } else {
          toast.error(error.error || "Failed to add member");
        }
      }
    } catch {
      toast.error("Failed to add member");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    try {
      const res = await fetch(`/api/teams/${id}/members?userId=${userId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Member removed");
        if (userId === currentUserId) {
          router.push("/teams"); // Left the team
        } else {
          loadMembers();
        }
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to remove member");
      }
    } catch {
      toast.error("Failed to remove member");
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/teams/${id}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (res.ok) {
        toast.success("Role updated");
        loadMembers();
      } else {
        toast.error("Failed to update role");
      }
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/teams/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, description: editDesc }),
      });
      if (res.ok) {
        toast.success("Team settings updated");
        loadTeamInfo();
      } else {
        toast.error("Failed to update settings");
      }
    } catch {
      toast.error("Failed to update settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDisbandTeam = async () => {
    if (!confirm("Are you ABSOLUTELY sure? This will remove all members. Prompts will become unassigned drafts in their creators' workspaces.")) return;
    try {
      const res = await fetch(`/api/teams/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Team disbanded");
        router.push("/teams");
      } else {
        toast.error("Failed to disband team");
      }
    } catch {
      toast.error("Failed to disband team");
    }
  };

  if (!team) return <div className="flex-1 min-h-screen pt-24 text-center">Loading team...</div>;

  const isAdminOrOwner = team.userRole === "owner" || team.userRole === "admin";

  return (
    <div className="flex-1 min-h-screen bg-dots pt-16">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 pt-8 pb-12">
        {/* Header */}
        <div className="mb-8">
          <Link href="/teams" className="inline-flex items-center text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-3 h-3 mr-1" />
            Back to Teams
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-sans font-bold tracking-tight text-foreground flex items-center gap-3">
                {team.name}
                <span className="text-[10px] uppercase tracking-widest bg-accent/10 text-accent px-2 py-0.5 rounded-full font-bold">
                  {team.userRole}
                </span>
              </h1>
              <p className="text-sm font-sans text-muted-foreground mt-1 max-w-xl">
                {team.description || "No description provided."}
              </p>
            </div>
            <Link href={`/chat?teamId=${id}`}>
              <Button className="hidden sm:flex bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-4">
                <Plus className="w-4 h-4 mr-2" />
                New Team Prompt
              </Button>
            </Link>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex gap-1 border-b border-border mb-8 overflow-x-auto pb-px">
          {[
            { id: "prompts", label: "Team Prompts", icon: Folder },
            { id: "members", label: "Members", icon: Users },
            { id: "settings", label: "Settings", icon: Settings, hidden: !isAdminOrOwner },
          ].map((tab) => {
            if (tab.hidden) return null;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-sans font-bold transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-accent text-accent"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content: Prompts */}
        {activeTab === "prompts" && (
          <div className="space-y-6">
            {loadingPrompts ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-40 bg-card border border-border animate-pulse rounded-2xl" />
                <div className="h-40 bg-card border border-border animate-pulse rounded-2xl" />
              </div>
            ) : prompts.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border rounded-2xl bg-card">
                <Folder className="w-10 h-10 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="font-sans font-bold text-lg mb-2">No prompts here</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Save prompts to this team from the Studio to share them with your team members.
                </p>
                <Link href="/chat">
                  <Button>Open Studio</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prompts.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    showActions={isAdminOrOwner || prompt.authorId === currentUserId}
                    onEdit={(p) => router.push(`/chat?promptId=${p.id}`)}
                    onDelete={async (id) => {
                      try {
                        await fetch(`/api/prompts/${id}`, { method: "DELETE" });
                        loadPrompts();
                      } catch {}
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Members */}
        {activeTab === "members" && (
          <div className="space-y-8">
            {isAdminOrOwner && (
              <form onSubmit={handleAddMember} className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row items-end gap-4 max-w-2xl">
                <div className="flex-1 w-full">
                  <label className="text-xs font-semibold mb-1 block">Invite Member by Email</label>
                  <Input 
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    placeholder="colleague@company.com" 
                    className="bg-background"
                  />
                </div>
                <div className="w-full sm:w-40">
                  <label className="text-xs font-semibold mb-1 block">Role</label>
                  <select 
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value)}
                    className="w-full h-10 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
                <Button type="submit" disabled={addingMember} className="w-full sm:w-auto shrink-0">
                  {addingMember ? "Sending..." : "Add Member"}
                </Button>
              </form>
            )}

            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/20">
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">User</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground w-40">Role</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground w-20 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-foreground/5 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center font-bold text-xs uppercase">
                            {member.userName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-sans font-bold text-sm">{member.userName} {member.userId === currentUserId && "(You)"}</div>
                            <div className="text-xs text-muted-foreground">{member.userEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {isAdminOrOwner && member.role !== "owner" && member.userId !== currentUserId ? (
                          <select 
                            value={member.role}
                            onChange={(e) => handleUpdateRole(member.userId, e.target.value)}
                            className="bg-transparent text-sm font-semibold border-b border-dashed border-border pb-1 focus:outline-none"
                          >
                            <option value="admin">Admin</option>
                            <option value="member">Member</option>
                            <option value="viewer">Viewer</option>
                          </select>
                        ) : (
                          <div className="flex items-center gap-1.5 text-sm font-bold capitalize">
                            {member.role === "owner" ? <Shield className="w-3.5 h-3.5 text-accent" /> : <User className="w-3.5 h-3.5 text-muted-foreground" />}
                            <span className={member.role === "owner" ? "text-accent" : "text-foreground"}>{member.role}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {(isAdminOrOwner && member.role !== "owner") || member.userId === currentUserId ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRemoveMember(member.userId)}
                            className="h-8 text-destructive border-destructive/20 hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
                          >
                            {member.userId === currentUserId ? "Leave Team" : "Remove"}
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: Settings */}
        {activeTab === "settings" && isAdminOrOwner && (
          <div className="space-y-8 max-w-2xl">
            <form onSubmit={handleSaveSettings} className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-sans font-bold text-lg mb-4">Team Details</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-xs font-semibold mb-1 block">Team Name</label>
                  <Input 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold mb-1 block">Description</label>
                  <Input 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="bg-background"
                  />
                </div>
              </div>
              <Button type="submit" disabled={savingSettings}>
                {savingSettings ? "Saving..." : "Save Changes"}
              </Button>
            </form>

            {team.userRole === "owner" && (
              <div className="border border-destructive/30 rounded-2xl p-6 bg-destructive/5">
                <h3 className="font-sans font-bold text-lg text-destructive flex items-center gap-2 mb-2">
                  <Trash className="w-5 h-5" />
                  Danger Zone
                </h3>
                <p className="text-sm text-destructive/80 mb-6">
                  Disbanding the team will permanently remove all members. Team prompts will not be deleted but will lose their team association. This action cannot be undone.
                </p>
                <Button 
                  onClick={handleDisbandTeam}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold"
                >
                  Disband Team
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}