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
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const router = useRouter();
  const { data: session, isPending: authPending } = authClient.useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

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
    if (authPending) return;
    if (!session) {
      router.push("/signin?redirect=/settings");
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
    fetchSettings();
  }, [session, authPending, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSuccess(true);
        toast.success("Settings saved");
        setTimeout(() => setSuccess(false), 3000);
      } else {
        toast.error("Failed to save settings");
      }
    } catch {
      toast.error("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  if (authPending || loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-56px)] bg-dots">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  const keyFields = [
    {
      id: "gemini",
      label: "Gemini API Key",
      placeholder: "AIzaSy...",
      field: "geminiKey" as const,
      showKey: "gemini" as const,
    },
    {
      id: "openai",
      label: "OpenAI API Key",
      placeholder: "sk-proj-...",
      field: "openaiKey" as const,
      showKey: "openai" as const,
    },
    {
      id: "anthropic",
      label: "Anthropic API Key",
      placeholder: "sk-ant-...",
      field: "anthropicKey" as const,
      showKey: "anthropic" as const,
    },
  ];

  return (
    <div className="flex-1 min-h-[calc(100vh-56px)] bg-dots">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 pt-8 sm:pt-12 pb-12">
        {/* Page header */}
        <div className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-extrabold tracking-tight mb-3">
            Settings
          </h1>
          <p className="text-sm font-sans font-semibold text-accent">
            Configure your operator profile
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          {/* Main form */}
          <div className="md:col-span-2 space-y-6">
            {/* BYOK card */}
            <div className="bg-card border border-border rounded-2xl brutal-shadow overflow-hidden">
              <div className="p-4 border-b border-border bg-accent/10 text-accent flex items-start gap-3">
                <Key className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <h2 className="font-bold font-sans tracking-tight text-base sm:text-lg leading-tight">
                  API Provider Keys (BYOK)
                </h2>
              </div>
              <div className="p-6">
                <p className="text-xs font-sans font-medium text-muted-foreground mb-8 leading-relaxed border-l-4 border-accent pl-4">
                  Bring your own keys. They are stored for your account, masked
                  after save, and used only for your AI generation and chat
                  requests.
                </p>

                <form onSubmit={handleSave} className="space-y-6">
                  {keyFields.map(
                    ({ id, label, placeholder, field, showKey }) => (
                      <div key={id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label
                            htmlFor={`${id}-api-key`}
                            className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                            {label}
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setShow((prev) => ({
                                ...prev,
                                [showKey]: !prev[showKey],
                              }))
                            }
                            aria-label={`${show[showKey] ? "Hide" : "Show"} ${label}`}
                            className="text-[10px] font-sans font-bold text-muted-foreground hover:text-accent flex items-center gap-1 transition-colors focus-visible:outline-none"
                          >
                            {show[showKey] ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            {show[showKey] ? "hide" : "show"}
                          </button>
                        </div>
                        <Input
                          id={`${id}-api-key`}
                          type={show[showKey] ? "text" : "password"}
                          placeholder={placeholder}
                          value={form[field]}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              [field]: e.target.value,
                            }))
                          }
                          className="rounded-xl border border-border bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all"
                        />
                      </div>
                    ),
                  )}

                  {/* Model select */}
                  <div className="space-y-2">
                    <label
                      htmlFor="preferred-model"
                      className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                      Preferred Fallback Model
                    </label>
                    <select
                      id="preferred-model"
                      value={form.preferredModel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          preferredModel: e.target.value,
                        }))
                      }
                      className="w-full h-12 px-4 border border-border bg-background font-sans font-semibold text-sm rounded-xl focus:outline-none focus:border-accent brutal-shadow-sm cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:1.25em] bg-[right_1em_center] bg-no-repeat"
                    >
                      <option value="gemini-2.5-flash">
                        GEMINI-2.5-FLASH (DEFAULT)
                      </option>
                      <option value="gemini-2.5-pro">
                        GEMINI-2.5-PRO (ADVANCED)
                      </option>
                      <option value="gpt-4o">GPT-4O (OPENAI DEFAULT)</option>
                      <option value="gpt-4o-mini">
                        GPT-4O-MINI (COST-EFFICIENT)
                      </option>
                      <option value="claude-3-5-sonnet-20241022">
                        CLAUDE-3.5-SONNET
                      </option>
                      <option value="claude-3-5-haiku-20241022">
                        CLAUDE-3.5-HAIKU
                      </option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className={`w-full rounded-xl border border-border font-sans font-bold text-base h-14 brutal-shadow-hover transition-all ${
                      success
                        ? "bg-accent text-accent-foreground"
                        : "bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                        SAVING...
                      </>
                    ) : success ? (
                      <>
                        <Check className="w-5 h-5 mr-3" />
                        SAVED
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-3" />
                        SAVE SETTINGS
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* User profile */}
            <div className="bg-card border border-border rounded-2xl brutal-shadow overflow-hidden">
              <div className="p-4 border-b border-border bg-accent/10 text-accent flex items-center gap-3">
                <Settings className="w-4 h-4" />
                <h2 className="font-bold font-sans tracking-tight text-base">
                  Operator Profile
                </h2>
              </div>
              <div className="p-5 space-y-4 font-sans text-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Name
                  </p>
                  <p className="font-bold text-foreground truncate">
                    {session?.user.name || "—"}
                  </p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Email
                  </p>
                  <p className="font-bold text-foreground truncate">
                    {session?.user.email || "—"}
                  </p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="text-[11px] text-muted-foreground/60 leading-relaxed font-medium">
                    Auth managed by Better Auth.
                  </p>
                </div>
              </div>
            </div>

            {/* System health */}
            <div className="bg-card border border-border rounded-2xl brutal-shadow overflow-hidden">
              <div className="p-4 border-b border-border bg-accent/10 text-accent flex items-center gap-3">
                <Cpu className="w-4 h-4" />
                <h2 className="font-bold font-sans tracking-tight text-base">
                  System Status
                </h2>
              </div>
              <div className="p-5 space-y-3 font-sans text-xs">
                <div className="flex justify-between items-center border-b border-border pb-3">
                  <span className="font-bold uppercase tracking-wider text-foreground/70 flex items-center gap-2">
                    <Database className="w-3.5 h-3.5" />
                    Database
                  </span>
                  <span className="font-bold uppercase rounded-full bg-accent/15 text-accent border border-accent/25 px-2.5 py-0.5 text-[10px]">
                    Online
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-border pb-3">
                  <span className="font-bold uppercase tracking-wider text-foreground/70 flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5" />
                    Studio Node
                  </span>
                  <span className="font-semibold text-foreground/60 text-[10px]">
                    v2.0-Prod
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase tracking-wider text-foreground/70 flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" />
                    BYOK Engine
                  </span>
                  <span className="font-bold uppercase rounded-full bg-accent/15 text-accent border border-accent/25 px-2.5 py-0.5 text-[10px]">
                    Enabled
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
