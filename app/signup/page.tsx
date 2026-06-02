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

  const signInHref =
    redirectTo !== "/chat"
      ? `/signin?redirect=${encodeURIComponent(redirectTo)}`
      : "/signin";

  return (
    <main className="min-h-screen bg-dots pt-8 sm:pt-16 pb-16 sm:pb-12 flex items-center justify-center font-sans">
      <div className="w-full max-w-md px-4 sm:px-6 z-10">
        <Card className="bg-background border-4 border-foreground p-0 rounded-none brutal-shadow">
          <div className="p-8 border-b-4 border-foreground bg-accent text-black">
            <h1 className="text-4xl font-black uppercase tracking-tighter mb-2 leading-none">
              Register
            </h1>
            <p className="text-sm font-mono font-bold opacity-80 uppercase tracking-widest">
              Create operator profile
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-xs font-bold font-mono uppercase tracking-widest text-foreground flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-accent inline-block" />
                Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="OPERATOR NAME"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="rounded-none border-2 border-foreground bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-bold font-mono uppercase tracking-widest text-foreground flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-accent inline-block" />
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
                className="rounded-none border-2 border-foreground bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-xs font-bold font-mono uppercase tracking-widest text-foreground flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-accent inline-block" />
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
                className="rounded-none border-2 border-foreground bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground mt-2">
                * Minimum 8 characters required
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="text-xs font-bold font-mono uppercase tracking-widest text-foreground flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-accent inline-block" />
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-none border-2 border-foreground bg-background font-mono text-sm h-12 focus-visible:ring-0 focus-visible:border-accent brutal-shadow-sm transition-all placeholder:text-muted-foreground/50"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-4 bg-destructive text-destructive-foreground border-2 border-foreground font-mono font-bold text-xs uppercase tracking-wider">
                [ERROR]: {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-foreground text-background border-2 border-foreground rounded-none hover:bg-accent hover:text-black font-sans font-black text-lg h-14 uppercase tracking-widest brutal-shadow-hover transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="inline-block animate-spin mr-3">⚙</span>
                  PROCESSING...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5 mr-3" />
                  CREATE OPERATOR
                </>
              )}
            </Button>

            <div className="relative my-8">
              <span className="absolute inset-0 flex items-center">
                <span className="w-full border-t-2 border-foreground" />
              </span>
              <span className="relative flex justify-center text-xs font-mono font-bold uppercase tracking-widest text-foreground bg-background px-4 mx-auto w-fit">
                EXTERNAL AUTH
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button
                type="button"
                variant="outline"
                className="rounded-none border-2 border-foreground font-sans font-bold uppercase h-12 bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all tracking-wider"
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
                className="rounded-none border-2 border-foreground font-sans font-bold uppercase h-12 bg-background hover:bg-foreground hover:text-background brutal-shadow-hover transition-all tracking-wider"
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

          <div className="p-6 border-t-4 border-foreground bg-background">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-center mb-4 text-foreground/70">
              EXISTING OPERATOR?
            </p>
            <Link href={signInHref}>
              <Button
                variant="outline"
                className="w-full rounded-none border-2 border-foreground font-sans font-black text-sm h-12 bg-background hover:bg-accent hover:text-black hover:border-accent transition-all tracking-widest uppercase brutal-shadow-hover"
              >
                INITIATE LOGIN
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
