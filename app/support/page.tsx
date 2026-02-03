'use client';

import React from "react"

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { ArrowLeft, Send, FileText } from 'lucide-react';

export default function SupportPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('prompt-suggestion');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate inputs
    if (!title || !description || !contact) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (!contact.includes('@')) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Simulate submission
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      console.log('Support submission:', { title, category, description, contact });
    }, 1000);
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
                  <Send className="w-6 h-6 text-accent" />
                </div>
                <h1 className="text-3xl font-bold font-mono text-foreground mb-2">Thank You</h1>
                <p className="text-sm text-muted-foreground font-mono">
                  Your message has been received. We&apos;ll review your submission and get back to you soon.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-mono text-muted-foreground">
                  Confirmation will be sent to: <span className="text-foreground font-bold">{contact}</span>
                </p>
                <Link href="/">
                  <Button className="w-full bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono h-10">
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

      {/* Support Form */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="border-border p-8 rounded-none">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-accent" />
                <h1 className="text-3xl font-bold font-mono text-foreground">support</h1>
              </div>
              <p className="text-sm text-muted-foreground font-mono">
                Submit a prompt suggestion, report a bug, or request a feature
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="title" className="text-xs font-bold font-mono text-accent">
                  title *
                </label>
                <Input
                  id="title"
                  type="text"
                  placeholder="e.g., New Safety Template for Content Moderation"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-none border-border bg-background font-mono text-sm h-10"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category" className="text-xs font-bold font-mono text-accent">
                  category *
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-none border border-border bg-background font-mono text-sm text-foreground h-10"
                >
                  <option value="prompt-suggestion">Prompt Suggestion</option>
                  <option value="bug-report">Bug Report</option>
                  <option value="feature-request">Feature Request</option>
                  <option value="general-feedback">General Feedback</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-xs font-bold font-mono text-accent">
                  description *
                </label>
                <textarea
                  id="description"
                  placeholder="Describe your submission in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-none border border-border bg-background font-mono text-sm text-foreground resize-none h-32"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="contact" className="text-xs font-bold font-mono text-accent">
                  email *
                </label>
                <Input
                  id="contact"
                  type="email"
                  placeholder="you@example.com"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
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
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-8 border-t border-border">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-secondary/50 rounded-none">
                  <p className="text-xs font-bold font-mono text-accent mb-2">Prompt Suggestions</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    Help us grow the library by suggesting new system message templates
                  </p>
                </div>
                <div className="p-4 bg-secondary/50 rounded-none">
                  <p className="text-xs font-bold font-mono text-accent mb-2">Feedback</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    Let us know how we can improve your experience
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
