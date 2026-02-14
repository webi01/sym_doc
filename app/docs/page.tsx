import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, FileCode, User, Plug, Wrench } from 'lucide-react';

const CATEGORIES = [
  {
    name: 'Safety',
    path: '/docs/safety/content-filter',
    description: 'Content filters, jailbreak guards, PII redaction, and adversarial defense.',
    count: 3,
    icon: Shield,
  },
  {
    name: 'Formatting',
    path: '/docs/formatting/json-strict',
    description: 'Strict output formats: JSON, markdown, YAML, XML, and schema validation.',
    count: 2,
    icon: FileCode,
  },
  {
    name: 'Roles',
    path: '/docs/roles/coding-assistant',
    description: 'Expert personas: engineers, reviewers, writers, QA, and more.',
    count: 3,
    icon: User,
  },
  {
    name: 'API',
    path: '/docs/api/sql-query-generator',
    description: 'API assistants, query generators, schema builders, and specs.',
    count: 3,
    icon: Plug,
  },
  {
    name: 'Utility',
    path: '/docs/utility/summarizer',
    description: 'Summarizers, explainers, email writers, and productivity tools.',
    count: 3,
    icon: Wrench,
  },
];

export default function DocsHome() {
  return (
    <div className="flex-1 overflow-auto bg-background">
      <main className="sm:max-w-5/6 mx-auto sm:p-12 p-12">
        <div className="mb-16">
          <div className="mb-6">
            <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
              /docs
            </code>
          </div>
          <h1 className="text-5xl font-bold font-mono text-foreground mb-4 leading-tight">
            System Message
            <br />
            <span className="text-accent">Library</span>
          </h1>
          <p className="text-lg text-muted-foreground font-mono mb-8 max-w-2xl leading-relaxed">
            Browse, copy, and customize production-ready system message templates for your AI applications.
          </p>
          <div className="flex gap-3">
            <Link href="/docs/safety/content-filter">
              <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono">
                <span>Start Browsing</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="rounded-none font-mono">
                Generate Custom
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {CATEGORIES.map((category) => (
            <Link key={category.name} href={category.path}>
              <Card className="bg-card border-border p-5 rounded-none hover:border-accent transition-all hover:shadow-md cursor-pointer h-full flex flex-col group">
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 bg-accent/10 rounded-md">
                    <category.icon className="h-5 w-5 text-accent" />
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">
                    {category.count} templates
                  </span>
                </div>
                <h3 className="font-bold font-mono text-accent mb-2 text-lg">
                  /{category.name.toLowerCase()}
                </h3>
                <p className="text-sm text-muted-foreground font-mono flex-1">
                  {category.description}
                </p>
                <div className="mt-4 pt-3 border-t border-border flex items-center text-xs text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>View templates</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
        
        <div className="border-t border-border pt-12">
          <h2 className="text-2xl font-bold font-mono text-accent mb-6">
            quick start
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="border border-border bg-card p-5 rounded-none hover:border-accent/50 transition-colors">
              <p className="font-mono text-sm">
                <span className="text-accent"># 1.</span> Browse categories or use search
              </p>
            </div>
            <div className="border border-border bg-card p-5 rounded-none hover:border-accent/50 transition-colors">
              <p className="font-mono text-sm">
                <span className="text-accent"># 2.</span> Click any template to view details
              </p>
            </div>
            <div className="border border-border bg-card p-5 rounded-none hover:border-accent/50 transition-colors">
              <p className="font-mono text-sm">
                <span className="text-accent"># 3.</span> Use copy button for system message
              </p>
            </div>
            <div className="border border-border bg-card p-5 rounded-none hover:border-accent/50 transition-colors">
              <p className="font-mono text-sm">
                <span className="text-accent"># 4.</span> Or use chat to generate custom
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-12 p-6 bg-accent/5 border border-accent/20 rounded-none">
          <h3 className="font-bold font-mono text-accent mb-2">
            Need a custom template?
          </h3>
          <p className="text-sm text-muted-foreground font-mono mb-4">
            Describe what you&apos;re building and I&apos;ll generate a production-ready system message for you.
          </p>
          <Link href="/chat">
            <Button variant="outline" className="font-mono">
              Open Chat Generator
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
