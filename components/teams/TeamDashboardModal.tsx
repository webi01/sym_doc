"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Shield,
  X,
  UserPlus,
  Trash2,
  Settings,
  TerminalSquare,
  BadgeAlert,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Team, TeamMember, TeamRole } from "@/types/team";

interface TeamDashboardModalProps {
  teamId: string;
  isOpen: boolean;
  onClose: () => void;
  onTeamUpdated?: () => void;
  onTeamDeleted?: () => void;
}

export function TeamDashboardModal({
  teamId,
  isOpen,
  onClose,
  onTeamUpdated,
  onTeamDeleted,
}: TeamDashboardModalProps) {
  const [team, setTeam] = useState<(Team & { userRole: TeamRole }) | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);

  // Invite Member State
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamRole>("member");
  const [inviting, setInviting] = useState(false);

  // Edit Team State
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [updating, setUpdating] = useState(false);
  const [disbanding, setDisbanding] = useState(false);

  const loadTeamDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/teams/${teamId}`);
      if (res.ok) {
        const data = await res.json();
        setTeam(data);
        setTeamName(data.name);
        setTeamDesc(data.description || "");
      } else {
        toast.error("Failed to load team details");
        onClose();
      }
    } catch {
      toast.error("Error loading team details");
    } finally {
      setLoading(false);
    }
  }, [teamId, onClose]);

  const loadMembers = useCallback(async () => {
    setMembersLoading(true);
    try {
      const res = await fetch(`/api/teams/${teamId}/members`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch {
      console.error("Error loading team members");
    } finally {
      setMembersLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    if (isOpen) {
      loadTeamDetails();
      loadMembers();
    }
  }, [isOpen, loadTeamDetails, loadMembers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || inviting) return;

    setInviting(true);
    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });

      if (res.ok) {
        toast.success("Member added to team!");
        setInviteEmail("");
        setInviteRole("member");
        loadMembers();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to add member");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (userId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from this team?`)) return;

    try {
      const res = await fetch(`/api/teams/${teamId}/members?userId=${userId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Member removed");
        loadMembers();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to remove member");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  const handleUpdateRole = async (userId: string, newRole: TeamRole) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });

      if (res.ok) {
        toast.success("Role updated");
        loadMembers();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to update role");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  const handleUpdateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || updating) return;

    setUpdating(true);
    try {
      const res = await fetch(`/api/teams/${teamId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: teamName.trim(), description: teamDesc.trim() }),
      });

      if (res.ok) {
        toast.success("Team settings updated successfully");
        if (onTeamUpdated) onTeamUpdated();
        loadTeamDetails();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to update team");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setUpdating(false);
    }
  };

  const handleDisbandTeam = async () => {
    if (
      !confirm(
        "CRITICAL WARNING: This will permanently delete this team and disband all membership. Prompts belonging to this team will lose their team association but remain in original workspace drafts. This action cannot be undone. Are you absolutely sure?"
      )
    )
      return;

    setDisbanding(true);
    try {
      const res = await fetch(`/api/teams/${teamId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Team workspace disbanded");
        onClose();
        if (onTeamDeleted) onTeamDeleted();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to disband team");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setDisbanding(false);
    }
  };

  if (!isOpen) return null;

  const isOwnerOrAdmin = team?.userRole === "owner" || team?.userRole === "admin";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-100 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-card border border-border rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-card/50">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-accent" />
            <h3 className="font-bold font-sans tracking-tight text-lg text-foreground">
              {loading ? "Loading Workspace Settings..." : `Settings: ${team?.name}`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 p-12 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            
            {/* Left Side: Members and Invite Panel */}
            <div className="p-6 space-y-6">
              
              {/* Roster list */}
              <div className="space-y-4">
                <span className="text-[11px] font-sans font-bold tracking-wider text-accent uppercase block border-b border-border pb-2">
                  Node Roster ({members.length})
                </span>
                
                {membersLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full rounded-xl" />
                    <Skeleton className="h-10 w-full rounded-xl" />
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-sans font-bold text-foreground truncate">
                            {member.userName}
                          </p>
                          <p className="font-sans text-[10px] text-muted-foreground truncate">
                            {member.userEmail}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isOwnerOrAdmin && member.role !== "owner" ? (
                            <>
                              <select
                                value={member.role}
                                onChange={(e) => handleUpdateRole(member.userId, e.target.value as TeamRole)}
                                className="text-[10px] font-sans font-bold bg-background border border-border rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
                              >
                                <option value="admin">Admin</option>
                                <option value="member">Member</option>
                                <option value="viewer">Viewer</option>
                              </select>
                              <button
                                onClick={() => handleRemoveMember(member.userId, member.userName)}
                                className="p-1 rounded bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-colors border border-transparent hover:border-destructive"
                                title="Remove Member"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <span className="h-5 inline-flex items-center rounded-lg bg-foreground/5 px-2 py-0.5 text-[9px] font-sans font-bold text-muted-foreground uppercase border border-border">
                              {member.role}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Invite Panel */}
              {isOwnerOrAdmin && (
                <div className="border-t border-border/80 pt-5 space-y-4">
                  <span className="text-[11px] font-sans font-bold tracking-wider text-accent uppercase block border-b border-border pb-2">
                    Invite Member
                  </span>
                  <form onSubmit={handleInvite} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans font-bold text-muted-foreground uppercase">
                        Registered User Email
                      </label>
                      <Input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="e.g. dev@symdoc.io"
                        className="font-sans font-semibold text-xs h-9 rounded-xl border border-border bg-background"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans font-bold text-muted-foreground uppercase">
                        Privilege Role
                      </label>
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as TeamRole)}
                        className="w-full h-9 px-3 border border-border bg-background font-sans font-bold text-xs rounded-xl focus:outline-none cursor-pointer"
                      >
                        <option value="admin">Admin (Edit & invite others)</option>
                        <option value="member">Member (Edit shared assets)</option>
                        <option value="viewer">Viewer (Read-only access)</option>
                      </select>
                    </div>
                    <Button
                      type="submit"
                      disabled={!inviteEmail.trim() || inviting}
                      className="w-full rounded-xl border border-border bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-bold text-xs h-9"
                    >
                      {inviting ? "Inviting..." : "Add Member"}
                    </Button>
                  </form>
                </div>
              )}

            </div>

            {/* Right Side: Edit settings and Danger Zone */}
            <div className="p-6 space-y-6">
              <span className="text-[11px] font-sans font-bold tracking-wider text-accent uppercase block border-b border-border pb-2">
                Workspace Properties
              </span>

              {isOwnerOrAdmin ? (
                <form onSubmit={handleUpdateTeam} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold font-sans tracking-wide text-muted-foreground uppercase block">
                      Workspace Name *
                    </label>
                    <Input
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="font-sans font-medium text-sm border border-border bg-background rounded-xl h-11 shadow-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold font-sans tracking-wide text-muted-foreground uppercase block">
                      Description
                    </label>
                    <Textarea
                      value={teamDesc}
                      onChange={(e) => setTeamDesc(e.target.value)}
                      className="font-sans font-normal text-sm border border-border bg-background rounded-xl min-h-24 shadow-none resize-none p-3"
                    />
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={updating}
                      className="font-sans font-bold text-xs h-10 px-5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-none"
                    >
                      {updating ? "Updating..." : "Save Workspace"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-sans font-bold text-muted-foreground uppercase">Name</p>
                    <p className="text-sm font-sans font-bold text-foreground mt-0.5">{team?.name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-sans font-bold text-muted-foreground uppercase">Description</p>
                    <p className="text-sm font-sans text-muted-foreground mt-0.5">{team?.description || "No description provided."}</p>
                  </div>
                </div>
              )}

              {/* Danger Zone for Owner */}
              {team?.userRole === "owner" && (
                <div className="border-t border-border pt-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-destructive font-sans font-bold text-xs uppercase tracking-wide">
                    <BadgeAlert className="w-4.5 h-4.5" />
                    Danger Zone
                  </div>
                  <p className="text-[10px] font-sans text-muted-foreground leading-relaxed">
                    Disbanding this team workspace will permanently sever member relationships. Team assets will be detached but retained in their original creators private drafts.
                  </p>
                  <Button
                    type="button"
                    onClick={handleDisbandTeam}
                    disabled={disbanding}
                    className="w-full rounded-xl border border-transparent bg-destructive text-white hover:bg-destructive/90 font-sans font-bold text-xs h-10 flex items-center justify-center gap-1.5 shadow-none"
                  >
                    {disbanding ? "Disbanding..." : "Disband Team Workspace"}
                  </Button>
                </div>
              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
