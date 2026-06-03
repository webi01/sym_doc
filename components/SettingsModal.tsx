"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  ChevronDown,
  X,
  Shield,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Tab = "General" | "API Keys" | "Account" | "System Status";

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("General");
  const [showAlert, setShowAlert] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const [form, setForm] = useState({
    openaiKey: "",
    anthropicKey: "",
    geminiKey: "",
    preferredModel: "gemini-2.5-flash",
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

    // Check initial hash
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
    if (!isOpen) return; // Only fetch if opened
    if (authPending) return;
    
    if (!session) {
      window.location.hash = "";
      router.push("/auth/login?redirect=" + encodeURIComponent(window.location.pathname + "#settings"));
      return;
    }

    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/user/settings");
        if (res.ok) {
          const data = await res.json();
          setForm({
            openaiKey: data.openaiKey || "",
            anthropicKey: data.anthropicKey || "",
            geminiKey: data.geminiKey || "",
            preferredModel: data.preferredModel || "gemini-2.5-flash",
          });
        }
      } catch (err) {
        console.error("Failed to fetch settings", err);
      } finally {
        setLoading(false);
      }
    };
    
    setLoading(true);
    fetchSettings();
  }, [isOpen, session, authPending, router]);

  const handleClose = () => {
    closeSettingsModal();
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Settings saved");
      } else {
        toast.error("Failed to save settings");
      }
    } catch {
      toast.error("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const tabs: { name: Tab; icon: any }[] = [
    { name: "General", icon: Settings },
    { name: "API Keys", icon: Key },
    { name: "Account", icon: User },
    { name: "System Status", icon: Cpu },
  ];

  const keyFields = [
    { id: "gemini", label: "Gemini API Key", placeholder: "AIzaSy...", field: "geminiKey" as const },
    { id: "openai", label: "OpenAI API Key", placeholder: "sk-proj-...", field: "openaiKey" as const },
    { id: "anthropic", label: "Anthropic API Key", placeholder: "sk-ant-...", field: "anthropicKey" as const },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 font-sans bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="absolute inset-0" 
        onClick={handleClose}
      />
      
      <div className="relative w-full max-w-[1000px] h-[85vh] min-h-[600px] bg-card border border-border rounded-2xl flex flex-col sm:flex-row overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Left Sidebar */}
        <div className="w-full sm:w-64 bg-muted/30 border-r border-border shrink-0 flex flex-col p-3">
          <div className="flex items-center mb-6 pl-2 pt-2">
            <button 
              onClick={handleClose} 
              className="p-1.5 rounded-lg hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-1 overflow-y-auto pr-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors w-full text-left",
                    isActive 
                      ? "bg-foreground/5 text-foreground font-semibold" 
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
        <div className="flex-1 flex flex-col h-full bg-card overflow-hidden">
          {(authPending || loading) ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 sm:p-10">
              <h1 className="text-xl font-semibold text-foreground mb-8">
                {activeTab}
              </h1>

              {/* General Tab */}
              {activeTab === "General" && (
                <div className="max-w-2xl">
                  {showAlert && (
                    <div className="bg-muted/40 rounded-xl p-5 mb-8 relative border border-border/50">
                      <button 
                        onClick={() => setShowAlert(false)}
                        className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <Shield className="w-6 h-6 text-foreground mb-3" />
                      <h3 className="font-semibold text-foreground mb-1 text-base">Secure your infrastructure</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Add your inference provider API keys to enable the Live Studio execution engine. Keys are masked and stored securely.
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => setActiveTab("API Keys")}
                        className="rounded-full bg-background border border-border text-sm font-medium h-9"
                      >
                        Set up API Keys
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-col divide-y divide-border/60">
                    <div className="py-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-foreground">Preferred model</span>
                      <div className="relative w-48 shrink-0">
                        <select
                          value={form.preferredModel}
                          onChange={(e) => {
                            setForm({ ...form, preferredModel: e.target.value });
                          }}
                          className="w-full h-10 pl-3 pr-8 bg-transparent border-0 text-sm font-medium text-foreground focus:ring-0 cursor-pointer appearance-none text-right"
                        >
                          <optgroup label="Google">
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
                        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                     <Button onClick={handleSave} disabled={saving} className="rounded-full px-6 shadow-none">
                       {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                       Save changes
                     </Button>
                  </div>
                </div>
              )}

              {/* API Keys Tab */}
              {activeTab === "API Keys" && (
                <div className="max-w-2xl">
                  <div className="flex flex-col divide-y divide-border/60">
                    {keyFields.map(({ id, label, placeholder, field }) => (
                      <div key={id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <span className="text-sm text-foreground block mb-1">{label}</span>
                          <div className="flex items-center gap-2">
                            <Input
                              type={show[id as keyof typeof show] ? "text" : "password"}
                              placeholder={placeholder}
                              value={form[field]}
                              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                              className="bg-transparent border-0 p-0 h-auto text-sm text-muted-foreground focus-visible:ring-0 shadow-none font-mono"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShow((prev) => ({ ...prev, [id]: !prev[id as keyof typeof prev] }))}
                          className="text-xs font-medium text-muted-foreground hover:text-foreground shrink-0"
                        >
                          {show[id as keyof typeof show] ? "Hide" : "Show"}
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-8 flex justify-end">
                     <Button onClick={handleSave} disabled={saving} className="rounded-full px-6 shadow-none">
                       {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                       Save keys
                     </Button>
                  </div>
                </div>
              )}

              {/* Account Tab */}
              {activeTab === "Account" && (
                <div className="max-w-2xl">
                  <div className="flex flex-col divide-y divide-border/60">
                    <div className="py-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-foreground">Name</span>
                      <span className="text-sm text-muted-foreground font-medium">{session?.user?.name || "—"}</span>
                    </div>
                    <div className="py-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-foreground">Email address</span>
                      <span className="text-sm text-muted-foreground font-medium">{session?.user?.email || "—"}</span>
                    </div>
                    <div className="py-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-foreground">Authentication provider</span>
                      <span className="text-sm text-muted-foreground font-medium">Better Auth</span>
                    </div>
                  </div>
                </div>
              )}

              {/* System Status Tab */}
              {activeTab === "System Status" && (
                <div className="max-w-2xl">
                  <div className="flex flex-col divide-y divide-border/60">
                    <div className="py-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Database className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">Database</span>
                      </div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        Online
                      </span>
                    </div>
                    <div className="py-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Cpu className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">Studio Node</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-medium">
                        v2.0-Prod
                      </span>
                    </div>
                    <div className="py-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Zap className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">BYOK Engine</span>
                      </div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                        Enabled
                      </span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
