'use client';

import React from "react";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, LogIn } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function SignInForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/chat";
  const signUpHref = redirectTo !== "/chat" ? `/signup?redirect=${encodeURIComponent(redirectTo)}` : "/signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
      callbackURL: redirectTo,
    });

    if (signInError) {
      setError(signInError.message || "Failed to sign in");
      setLoading(false);
      return;
    }
    // Full page redirect so session cookie is applied and layout re-renders with new session
    window.location.href = redirectTo;
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <nav className="border-b border-border">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="rounded-none" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Home
            </Button>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      <section className="py-16 px-4">
        <div className="max-w-md mx-auto">
          <Card className="border-border p-8 rounded-none">
            <div className="mb-8">
              <h1 className="text-3xl font-bold font-mono text-foreground mb-2">
                sign in
              </h1>
              <p className="text-sm text-muted-foreground font-mono">
                Sign in to access your prompts and chats
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-xs font-bold font-mono text-accent"
                >
                  email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-xs font-bold font-mono text-accent"
                >
                  password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive rounded-none">
                  <p className="text-xs font-mono text-destructive">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono h-10"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="inline-block animate-spin mr-2">⌛</span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Sign In
                  </>
                )}
              </Button>

              <div className="relative my-6">
                <span className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </span>
                <span className="relative flex justify-center text-xs font-mono text-muted-foreground bg-card px-2">
                  or continue with
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none border-border font-mono h-10 bg-transparent"
                  disabled={loading}
                  onClick={async () => {
                    setLoading(true);
                    setError("");
                    await authClient.signIn.social({ provider: "google", callbackURL: redirectTo });
                  }}
                >
                  Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none border-border font-mono h-10 bg-transparent"
                  disabled={loading}
                  onClick={async () => {
                    setLoading(true);
                    setError("");
                    await authClient.signIn.social({ provider: "github", callbackURL: redirectTo });
                  }}
                >
                  GitHub
                </Button>
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground font-mono text-center mb-4">
                Don&apos;t have an account?
              </p>
              <Link href={signUpHref}>
                <Button
                  variant="outline"
                  className="w-full rounded-none border-border font-mono h-10 bg-transparent"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center font-mono">Loading...</div>}>
      <SignInForm />
    </Suspense>
  );
}
