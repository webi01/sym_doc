'use client';

import React from "react"

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate signup logic
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      console.log('Signup attempt:', formData);
    }, 1000);
    await authClient.signUp.email(formData)
  };

  if (success) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        {/* Navigation */}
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
            <Card className="border-border p-8 rounded-none text-center">
              <div className="mb-6">
                <div className="inline-block p-3 bg-accent/10 rounded-none mb-4">
                  <UserPlus className="w-6 h-6 text-accent" />
                </div>
                <h1 className="text-3xl font-bold font-mono text-foreground mb-2">Account Created</h1>
                <p className="text-sm text-muted-foreground font-mono">
                  Your account has been successfully created. You can now log in with your credentials.
                </p>
              </div>

              <div className="space-y-3">
                <Link href="/login">
                  <Button className="w-full bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono h-10">
                    Sign In
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full rounded-none border-border font-mono h-10 bg-transparent">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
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

      {/* Signup Form */}
      <section className="py-16 px-4">
        <div className="max-w-md mx-auto">
          <Card className="border-border p-8 rounded-none">
            <div className="mb-8">
              <h1 className="text-3xl font-bold font-mono text-foreground mb-2">signup</h1>
              <p className="text-sm text-muted-foreground font-mono">
                Create a new account to save your prompts
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-bold font-mono text-accent">
                  name
                </label>
                <Input
                  id="name"
                  type="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData((prev)=>({...prev, name:e.target.value}))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-bold font-mono text-accent">
                  email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData((prev)=>({...prev, email:e.target.value}))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-xs font-bold font-mono text-accent">
                  password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData((prev)=>({...prev, password:e.target.value}))}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground font-mono">
                  At least 8 characters
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="text-xs font-bold font-mono text-accent">
                  confirm password
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Create Account
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground font-mono text-center mb-4">
                Already have an account?
              </p>
              <Link href="/login">
                <Button variant="outline" className="w-full rounded-none border-border font-mono h-10 bg-transparent">
                  Sign In
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
