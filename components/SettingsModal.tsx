"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  Key,
  Save,
  Check,
  Loader2,
  Eye,
  EyeOff,
  Settings,
  Database,
  Cpu,
  Zap,
  X,
  Shield,
  User,
  Monitor,
  Moon,
  Sun,
  Server,
  ArrowRight,
  Download,
  Trash2,
  Activity,
  BarChart3
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Tab = "General" | "API Keys" | "Usage" | "Account" | "Infrastructure";

export const openSettingsModal = () => {
  window.location.hash = "settings";
  window.dispatchEvent(new Event("open-settings"));
};

export const closeSettingsModal = () => {
  window.location.hash = "";
  window.dispatchEvent(new Event("close-settings"));
};

export function SettingsModal() {
  const router = useRouter();
  const { data: session, isPending: authPending } = authClient.useSession();
  const { theme, setTheme } = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("General");
  const [isOpen, setIsOpen] = useState(false);

  const [form, setForm] = useState({
    openaiKey: "",
    anthropicKey: "",
    geminiKey: "",
    preferredModel: "gemini-3-flash",
  });

  const [show, setShow] = useState({
    openai: false,
    anthropic: false,
    gemini: false,
  });

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#settings") {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);

    handleHashChange();

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("open-settings", handleOpen);
    window.addEventListener("close-settings", handleClose);
    
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("open-settings", handleOpen);
      window.removeEventListener("close-settings", handleClose);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return; 
    if (authPending) return;
    
    if (!session) {
      closeSettingsModal();
      router.push("/auth/login?redirect=" + encodeURIComponent(window.location.pathname + "#settings"));
      return;
    }

    let isMounted = true;
    
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/user/settings");
        if (res.ok && isMounted) {
          const data = await res.json();
          setForm({
            openaiKey: data.openaiKey || "",
            anthropicKey: data.anthropicKey || "",
            geminiKey: data.geminiKey || "",
            preferredModel: data.preferredModel || "gemini-3-flash",
          });
        }
      } catch (err) {
        console.error("Failed to fetch settings", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    if (loading) fetchSettings();

    return () => { isMounted = false; };
  }, [isOpen, session, authPending, router, loading]);

  const handleExport = () => {
    window.open("/api/user/export", "_blank");
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you absolutely sure? This will permanently delete your account, settings, and all your protocols. This action cannot be undone.")) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/user/delete", {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Account deleted successfully");
        await authClient.signOut();
        window.location.href = "/";
      } else {
        toast.error("Failed to delete account");
        setSaving(false);
      }
    } catch {
      toast.error("Network error while deleting account");
      setSaving(false);
    }
  };

  const handleClose = () => closeSettingsModal();

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Preferences updated successfully");
      } else {
        toast.error("Failed to update preferences");
      }
    } catch {
      toast.error("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const tabs: { name: Tab; icon: import("lucide-react").LucideIcon }[] = [
    { name: "General", icon: Settings },
    { name: "API Keys", icon: Key },
    { name: "Usage", icon: BarChart3 },
    { name: "Account", icon: User },
    { name: "Infrastructure", icon: Server },
  ];

  const keyFields = [
    { id: "gemini", label: "Google Gemini", prefix: "gemini", placeholder: "AIzaSy...", field: "geminiKey" as const },
    { id: "openai", label: "OpenAI", prefix: "openai", placeholder: "sk-proj-...", field: "openaiKey" as const },
    { id: "anthropic", label: "Anthropic", prefix: "anthropic", placeholder: "sk-ant-...", field: "anthropicKey" as const },
  ];

  const hasMissingKeys = !form.geminiKey && !form.openaiKey && !form.anthropicKey;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 font-sans bg-black/20 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={handleClose} />
      
      <div className="relative w-full max-w-[800px] h-[70vh] min-h-[500px] max-h-[700px] bg-card border border-border rounded-xl flex flex-col sm:flex-row overflow-hidden shadow-none animate-in zoom-in-95 duration-150">
        
        {/* Left Sidebar */}
        <div className="w-full sm:w-56 bg-card border-r border-border shrink-0 flex flex-col pt-3">
          <div className="px-4 mb-4 mt-2">
            <h2 className="text-sm font-semibold text-foreground tracking-tight">Settings</h2>
          </div>
          <nav className="flex flex-col gap-0.5 overflow-y-auto px-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left",
                    isActive 
                      ? "bg-foreground/5 text-foreground" 
                      : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                  )}
                >
                  <tab.icon className={cn("w-4 h-4", isActive ? "text-foreground" : "text-muted-foreground")} />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col h-full bg-background overflow-hidden relative">
          
          <div className="absolute top-4 right-4 z-10">
            <button 
              onClick={handleClose} 
              className="p-1.5 rounded-md hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(authPending || loading) ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 sm:p-10 scrollbar-hide">
              <div className="max-w-2xl mx-auto">
                <h1 className="text-xl font-semibold text-foreground tracking-tight mb-8">
                  {activeTab}
                </h1>

                {/* --- GENERAL TAB --- */}
                {activeTab === "General" && (
                  <div className="space-y-10 animate-in fade-in duration-300">
                    
                    {/* Appearance Section */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Appearance</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Theme</span>
                          <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-md border border-border/50">
                            <button
                              onClick={() => setTheme("light")}
                              className={cn("flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors", theme === "light" ? "bg-background shadow-sm border border-border/50 text-foreground" : "text-muted-foreground hover:text-foreground")}
                            >
                              <Sun className="w-3.5 h-3.5" /> Light
                            </button>
                            <button
                              onClick={() => setTheme("dark")}
                              className={cn("flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors", theme === "dark" ? "bg-background shadow-sm border border-border/50 text-foreground" : "text-muted-foreground hover:text-foreground")}
                            >
                              <Moon className="w-3.5 h-3.5" /> Dark
                            </button>
                            <button
                              onClick={() => setTheme("system")}
                              className={cn("flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors", theme === "system" ? "bg-background shadow-sm border border-border/50 text-foreground" : "text-muted-foreground hover:text-foreground")}
                            >
                              <Monitor className="w-3.5 h-3.5" /> System
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Defaults Section */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Defaults</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Language</span>
                          <span className="text-sm text-muted-foreground">Auto-detect</span>
                        </div>
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Execution Model</span>
                          <div className="flex items-center gap-2 border border-border/60 bg-card rounded-md px-3 py-1.5">
                            <Cpu className="w-3.5 h-3.5 text-muted-foreground" />
                            <select
                              value={form.preferredModel}
                              onChange={(e) => setForm({ ...form, preferredModel: e.target.value })}
                              className="bg-transparent border-0 text-sm font-medium text-foreground focus:ring-0 cursor-pointer appearance-none outline-none"
                            >
                              <optgroup label="Google">
                                <option value="gemini-3-flash">Gemini 3 Flash</option>
                                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                              </optgroup>
                              <optgroup label="OpenAI">
                                <option value="gpt-4o">GPT-4o</option>
                                <option value="gpt-4o-mini">GPT-4o Mini</option>
                              </optgroup>
                              <optgroup label="Anthropic">
                                <option value="claude-sonnet-4-6">Claude Sonnet 4.6</option>
                                <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5</option>
                              </optgroup>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                       <Button onClick={handleSave} disabled={saving} className="h-9 px-6 rounded-md shadow-none font-medium">
                         {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                         Save Preferences
                       </Button>
                    </div>
                  </div>
                )}

                {/* --- API KEYS TAB --- */}
                {activeTab === "API Keys" && (
                  <div className="space-y-8 animate-in fade-in duration-300">
                    
                    {hasMissingKeys && (
                      <div className="bg-background border-l-2 border-accent p-4 flex gap-3 text-sm">
                        <Shield className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <div className="text-foreground">
                          <p className="font-medium mb-1">Zero-Trust Architecture</p>
                          <p className="text-muted-foreground text-xs leading-relaxed">
                            Symdoc executes protocols directly against inference providers using your own keys. 
                            Keys never touch our databases in plain text.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                      {keyFields.map(({ id, label, placeholder, field }) => {
                        const isSet = !!form[field];
                        return (
                          <div key={id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-medium text-foreground">{label}</span>
                                {isSet ? (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Configured</span>
                                ) : (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">Not Set</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <Input
                                  type={show[id as keyof typeof show] ? "text" : "password"}
                                  placeholder={placeholder}
                                  value={form[field]}
                                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                  className="bg-transparent border border-border/50 h-8 text-sm text-foreground focus-visible:ring-1 focus-visible:border-accent shadow-none font-mono max-w-sm rounded-md"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShow((prev) => ({ ...prev, [id]: !prev[id as keyof typeof prev] }))}
                                  className="text-[10px] font-medium text-muted-foreground hover:text-foreground shrink-0 p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
                                >
                                  {show[id as keyof typeof show] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="flex justify-end pt-4">
                       <Button onClick={handleSave} disabled={saving} className="h-9 px-6 rounded-md shadow-none font-medium bg-primary text-primary-foreground hover:bg-primary/90">
                         {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                         Save Keys
                       </Button>
                    </div>
                  </div>
                )}

                {/* --- USAGE TAB --- */}
                {activeTab === "Usage" && (
                  <div className="space-y-10 animate-in fade-in duration-300">
                    
                    {/* Current Plan */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Current Plan</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <div>
                            <span className="text-sm font-medium text-foreground block mb-1">Community Tier</span>
                            <span className="text-xs text-muted-foreground">Unlimited public protocols and BYOK execution.</span>
                          </div>
                          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">Current</span>
                        </div>
                      </div>
                    </div>

                    {/* Activity */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Activity (Last 30 Days)</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Protocol Executions</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-foreground font-mono">1,248</span>
                            <span className="text-[10px] font-mono text-muted-foreground/50">/ ∞</span>
                          </div>
                        </div>
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Workspace Storage</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-foreground font-mono">4.2 MB</span>
                            <span className="text-[10px] font-mono text-muted-foreground/50">/ 500 MB</span>
                          </div>
                        </div>
                        <div className="py-5 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-foreground">BYOK API Request Volume</span>
                            <span className="text-sm text-foreground font-mono">482</span>
                          </div>
                          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="w-1/4 h-full bg-accent rounded-full" />
                          </div>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            These requests are routed locally and billed directly to your configured Anthropic, OpenAI, or Google keys.
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* --- ACCOUNT TAB --- */}
                {activeTab === "Account" && (
                  <div className="space-y-10 animate-in fade-in duration-300">
                    
                    {/* Profile */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Profile</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Name</span>
                          <span className="text-sm text-muted-foreground font-mono">{session?.user?.name || "—"}</span>
                        </div>
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Email address</span>
                          <span className="text-sm text-muted-foreground font-mono">{session?.user?.email || "—"}</span>
                        </div>
                        <div className="py-4 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">Authentication</span>
                          <span className="text-sm text-muted-foreground">Better Auth</span>
                        </div>
                      </div>
                    </div>

                    {/* Data Controls */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">Data Controls</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between group">
                          <div>
                            <span className="text-sm font-medium text-foreground block">Export Workspace Data</span>
                            <span className="text-xs text-muted-foreground">Download all your prompts and configuration as JSON.</span>
                          </div>
                          <Button variant="outline" size="sm" onClick={handleExport} className="h-8 rounded shadow-none text-xs">
                            <Download className="w-3.5 h-3.5 mr-2" /> Export
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Danger Zone */}
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-destructive mb-4">Danger Zone</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40">
                        <div className="py-4 flex items-center justify-between">
                          <div>
                            <span className="text-sm font-medium text-foreground block">Delete Account</span>
                            <span className="text-xs text-muted-foreground">Permanently delete your account and all protocols.</span>
                          </div>
                          <Button variant="outline" size="sm" onClick={handleDeleteAccount} disabled={saving} className="h-8 rounded shadow-none text-xs text-destructive hover:text-destructive hover:bg-destructive/10 border-border/50">
                            {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Trash2 className="w-3.5 h-3.5 mr-2" />} Delete
                          </Button>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* --- INFRASTRUCTURE TAB --- */}
                {activeTab === "Infrastructure" && (
                  <div className="space-y-10 animate-in fade-in duration-300">
                    
                    <div>
                      <h3 className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground mb-4">System Status</h3>
                      <div className="flex flex-col border-y border-border/40 divide-y divide-border/40 font-mono text-sm">
                        
                        <div className="py-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Database className="w-4 h-4 text-muted-foreground" />
                            <span className="text-foreground">Database</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-xs">12ms</span>
                            <span className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
                            </span>
                          </div>
                        </div>

                        <div className="py-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Cpu className="w-4 h-4 text-muted-foreground" />
                            <span className="text-foreground">Execution Node</span>
                          </div>
                          <span className="text-muted-foreground text-xs">
                            v1.0.0-production
                          </span>
                        </div>

                        <div className="py-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Zap className="w-4 h-4 text-muted-foreground" />
                            <span className="text-foreground">BYOK Layer</span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            Direct Routing
                          </span>
                        </div>

                      </div>
                    </div>

                  </div>
                )}

              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
