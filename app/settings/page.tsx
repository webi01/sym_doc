"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { Settings, Key, Save, Check, Loader2, Lock, Eye, EyeOff } from "lucide-react";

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

  const [showOpenai, setShowOpenai] = useState(false);
  const [showAnthropic, setShowAnthropic] = useState(false);
  const [showGemini, setShowGemini] = useState(false);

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
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert("Failed to save settings");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  if (authPending || loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-24 bg-background">
      <div className="mb-10">
        <div className="mb-4">
          <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
            /settings
          </code>
        </div>
        <h1 className="text-4xl font-bold font-mono text-foreground mb-2 flex items-center gap-3">
          <Settings className="w-8 h-8 text-accent" />
          Account Settings
        </h1>
        <p className="text-muted-foreground font-mono text-sm max-w-xl">
          Configure your developer profile and personal LLM credentials.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card className="border-border p-6 rounded-none bg-card">
            <h2 className="text-lg font-bold font-mono mb-4 text-accent border-b border-border pb-2 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              API Provider Keys (BYOK)
            </h2>
            <p className="text-xs text-muted-foreground font-mono mb-6 leading-relaxed">
              Bring Your Own Key (BYOK) allows you to use your personal OpenAI/Anthropic accounts.
              We secure your keys in MongoDB and only use them for your active Chat sessions.
              Keys are masked once saved.
            </p>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold font-mono text-accent">
                    gemini API key
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowGemini(!showGemini)}
                    className="text-xs font-mono text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    {showGemini ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showGemini ? "hide" : "show"}
                  </button>
                </div>
                <Input
                  type={showGemini ? "text" : "password"}
                  placeholder="AIzaSy..."
                  value={form.geminiKey}
                  onChange={(e) => setForm((prev) => ({ ...prev, geminiKey: e.target.value }))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold font-mono text-accent">
                    openai API key
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowOpenai(!showOpenai)}
                    className="text-xs font-mono text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    {showOpenai ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showOpenai ? "hide" : "show"}
                  </button>
                </div>
                <Input
                  type={showOpenai ? "text" : "password"}
                  placeholder="sk-proj-..."
                  value={form.openaiKey}
                  onChange={(e) => setForm((prev) => ({ ...prev, openaiKey: e.target.value }))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold font-mono text-accent">
                    anthropic API key
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAnthropic(!showAnthropic)}
                    className="text-xs font-mono text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    {showAnthropic ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showAnthropic ? "hide" : "show"}
                  </button>
                </div>
                <Input
                  type={showAnthropic ? "text" : "password"}
                  placeholder="sk-ant-..."
                  value={form.anthropicKey}
                  onChange={(e) => setForm((prev) => ({ ...prev, anthropicKey: e.target.value }))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold font-mono text-accent block">
                  preferred fallback model
                </label>
                <select
                  value={form.preferredModel}
                  onChange={(e) => setForm((prev) => ({ ...prev, preferredModel: e.target.value }))}
                  className="w-full h-10 px-3 border border-border bg-background font-mono text-sm rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Default Gemini)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Advanced Reasoning)</option>
                  <option value="gpt-4o">gpt-4o (Default OpenAI)</option>
                  <option value="gpt-4o-mini">gpt-4o-mini (Cost-Efficient)</option>
                  <option value="claude-3-5-sonnet-20241022">claude-3-5-sonnet (Default Anthropic)</option>
                  <option value="claude-3-5-haiku-20241022">claude-3-5-haiku</option>
                </select>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <Button
                  type="submit"
                  className="bg-accent text-accent-foreground font-mono rounded-none hover:bg-accent/80 h-10 flex items-center gap-2"
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : success ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? "Saving..." : success ? "Saved Successfully!" : "Save Settings"}
                </Button>
                {success && (
                  <span className="text-xs text-green-500 font-mono animate-fade-in">
                    Credentials updated.
                  </span>
                )}
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-border p-6 rounded-none bg-card">
            <h2 className="text-sm font-bold font-mono mb-4 text-accent border-b border-border pb-2">
              User Profile
            </h2>
            <div className="space-y-4 text-sm font-mono">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase">Name</p>
                <p className="font-bold text-foreground truncate">{session?.user.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground uppercase">Email</p>
                <p className="font-bold text-foreground truncate">{session?.user.email || "N/A"}</p>
              </div>
              <div className="pt-2 border-t border-border">
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Authentication and user data are managed by Better Auth.
                </p>
              </div>
            </div>
          </Card>

          <Card className="border-border p-6 rounded-none bg-card">
            <h2 className="text-sm font-bold font-mono mb-3 text-accent border-b border-border pb-2">
              System Health
            </h2>
            <div className="space-y-2 text-xs font-mono text-muted-foreground">
              <div className="flex justify-between">
                <span>Database:</span>
                <span className="text-green-500">Connected</span>
              </div>
              <div className="flex justify-between">
                <span>Studio Node:</span>
                <span>v2.0-Prod</span>
              </div>
              <div className="flex justify-between">
                <span>BYOK Engine:</span>
                <span className="text-accent font-bold">Enabled</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
