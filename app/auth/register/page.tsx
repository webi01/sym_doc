"use client";

import React from "react";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function SignUpForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/chat";
  const signInHref =
    redirectTo !== "/chat"
      ? `/auth/login?redirect=${encodeURIComponent(redirectTo)}`
      : "/auth/login";
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (formData.password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    const { error: signUpError } = await authClient.signUp.email({
      email: formData.email,
      password: formData.password,
      name: formData.name,
      callbackURL: redirectTo,
    });

    if (signUpError) {
      setError(signUpError.message || "Failed to create account");
      setLoading(false);
      return;
    }
    // Full page redirect so session cookie is applied and layout re-renders with new session
    window.location.href = redirectTo;
  };

  return (
    <main className="flex-1 bg-dots py-12 flex items-center justify-center font-sans">
      <div className="w-full max-w-md px-4 sm:px-6 z-10">
        
        {/* Simple Brand Logo above card */}
        <div className="flex justify-center mb-8">
          <Link href="/" className="font-sans font-bold text-base tracking-tight text-foreground hover:text-accent transition-colors flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center text-background font-black text-[10px]">
              S
            </div>
            SYMDOC
          </Link>
        </div>

        <Card className="bg-card border border-border p-0 rounded-2xl overflow-hidden">
          <div className="p-8 border-b border-border bg-accent/10 text-accent">
            <h1 className="text-2xl font-bold tracking-tight mb-2 leading-none">
              Register
            </h1>
            <p className="text-sm font-sans font-semibold text-accent">
              Create operator profile
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Operator Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="rounded-xl border border-border bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="rounded-xl border border-border bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, password: e.target.value }))
                }
                className="rounded-xl border border-border bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
              <p className="text-[10px] font-sans font-semibold text-muted-foreground mt-2">
                * Minimum 8 characters required
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="text-xs font-sans font-bold text-foreground/75 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-xl border border-border bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 text-destructive border border-destructive/25 rounded-xl font-sans font-bold text-xs">
                [Error]: {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground border border-border rounded-xl hover:bg-accent hover:text-accent-foreground font-sans font-bold text-base h-14 brutal-shadow-hover transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="inline-block animate-spin mr-3">⚙</span>
                  Processing...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5 mr-3" />
                  Create Operator
                </>
              )}
            </Button>

            <div className="relative my-8">
              <span className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </span>
              <span className="relative flex justify-center text-xs font-sans font-bold text-muted-foreground/60 bg-card px-4 mx-auto w-fit">
                External Auth
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border border-border font-sans font-bold h-12 bg-card hover:bg-foreground/5 brutal-shadow-sm-hover transition-all text-foreground"
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  setError("");
                  await authClient.signIn.social({
                    provider: "google",
                    callbackURL: redirectTo,
                  });
                }}
              >
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border border-border font-sans font-bold h-12 bg-card hover:bg-foreground/5 brutal-shadow-sm-hover transition-all text-foreground"
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  setError("");
                  await authClient.signIn.social({
                    provider: "github",
                    callbackURL: redirectTo,
                  });
                }}
              >
                GitHub
              </Button>
            </div>
          </form>

          <div className="p-6 border-t border-border bg-background">
            <p className="text-xs font-sans font-bold text-center mb-4 text-muted-foreground/80">
              EXISTING OPERATOR?
            </p>
            <Link href={signInHref}>
              <Button
                variant="outline"
                className="w-full rounded-xl border border-border font-sans font-bold text-sm h-12 bg-card hover:bg-accent hover:text-accent-foreground hover:border-accent transition-all brutal-shadow-sm-hover"
              >
                Log In
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </main>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-dots flex items-center justify-center font-mono font-bold uppercase tracking-widest text-accent text-xl">
          INITIALIZING...
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
