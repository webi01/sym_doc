"use client";

import React from "react";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { UserPlus, Loader2, Github } from "lucide-react";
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
    <main className="relative flex-1 bg-dots flex flex-col items-center justify-center font-sans py-8 px-4">
      {/* Top back navigation link */}
      <div className="absolute -top-12 left-4 z-10">
        <Link href="/" className="font-sans font-bold text-xs tracking-tight text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-foreground/5 flex items-center justify-center text-foreground font-black text-[10px] border border-border/40">
            S
          </div>
          Back to Symdoc
        </Link>
      </div>

      <div className="w-full max-w-[400px] z-10 animate-in fade-in duration-300">
        <Card className="bg-card border border-border/80 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
          {/* Header */}
          <div className="flex flex-col items-center text-center pb-5 border-b border-border/50">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-sm mb-3 shadow-xs">
              S
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Create Account
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Initialize your protocol engineering workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="pt-5 space-y-3.5">
            {/* Name Field */}
            <div className="space-y-1">
              <label
                htmlFor="name"
                className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/80 flex items-center gap-1.5"
              >
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                Full name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background font-mono text-xs h-10 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary transition-all placeholder:text-muted-foreground/45"
                disabled={loading}
              />
            </div>

            {/* Email Field */}
            <div className="space-y-1">
              <label
                htmlFor="email"
                className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/80 flex items-center gap-1.5"
              >
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                Email address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="rounded-xl border border-border/80 bg-background font-mono text-xs h-10 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary transition-all placeholder:text-muted-foreground/45"
                disabled={loading}
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label
                htmlFor="password"
                className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/80 flex items-center gap-1.5"
              >
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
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
                className="rounded-xl border border-border/80 bg-background font-mono text-xs h-10 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary transition-all placeholder:text-muted-foreground/45"
                disabled={loading}
              />
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-1">
              <label
                htmlFor="confirmPassword"
                className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/80 flex items-center gap-1.5"
              >
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                Confirm password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-xl border border-border/80 bg-background font-mono text-xs h-10 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:border-primary transition-all placeholder:text-muted-foreground/45"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl font-sans font-semibold text-xs text-center animate-in fade-in slide-in-from-top-1 duration-200">
                {error}
              </div>
            )}

            {/* Primary Submit Button */}
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-bold text-sm h-10 rounded-xl transition-all shadow-xs mt-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating workspace...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Account
                </>
              )}
            </Button>

            {/* Divider */}
            <div className="relative my-4">
              <span className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </span>
              <span className="relative flex justify-center text-[9px] uppercase tracking-wider font-bold text-muted-foreground/60 bg-card px-2.5 mx-auto w-fit">
                Or continue with
              </span>
            </div>

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border border-border/80 font-sans font-bold text-xs h-9 bg-card hover:bg-foreground/5 hover:text-foreground transition-all text-foreground flex items-center justify-center cursor-pointer"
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
                <svg className="w-3.5 h-3.5 mr-1.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92( 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border border-border/80 font-sans font-bold text-xs h-9 bg-card hover:bg-foreground/5 hover:text-foreground transition-all text-foreground flex items-center justify-center cursor-pointer"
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
                <Github className="w-3.5 h-3.5 mr-1.5" />
                GitHub
              </Button>
            </div>
          </form>

          {/* Footer Navigation */}
          <div className="mt-5 pt-4 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link href={signInHref} className="font-bold text-foreground hover:text-primary underline underline-offset-4 transition-colors">
                Sign in
              </Link>
            </p>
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
        <div className="min-h-screen bg-dots flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
