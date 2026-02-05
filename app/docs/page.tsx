import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Code, Shield, Zap } from 'lucide-react';



export default function DocsHome() {
  const categories = [
    {
      name: 'Safety',
      path: '/docs/safety/content-filter',
      description: 'Content filters, jailbreak guards, and adversarial defense.',
      count: 2,
    },
    {
      name: 'Formatting',
      path: '/docs/formatting/json-strict',
      description: 'Strict output formats: JSON, markdown, structured data.',
      count: 2,
    },
    {
      name: 'Roles',
      path: '/docs/roles/coding-assistant',
      description: 'Expert personas: engineers, reviewers, writers, and more.',
      count: 2,
    },
  ];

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
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {categories.map((category) => (
            <Link key={category.name} href={category.path}>
              <Card className="bg-card border-border p-6 rounded-none hover:border-accent transition-all hover:shadow-lg cursor-pointer h-full flex flex-col">
                <h3 className="font-bold font-mono text-accent mb-2 text-lg">
                  /{category.name.toLowerCase()}
                </h3>
                <p className="text-sm text-muted-foreground font-mono mb-4 flex-1">
                  {category.description}
                </p>
                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <p className="text-xs text-muted-foreground font-mono">
                    {category.count} templates
                  </p>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <div className="border-t border-border pt-8">
          <h2 className="text-2xl font-bold font-mono text-accent mb-6">
            quick start
          </h2>
          <div className="space-y-4">
            <div className="border border-border bg-card p-4 rounded-none">
              <p className="font-mono text-sm">
                <span className="text-accent"># 1.</span> Browse categories in the sidebar
              </p>
            </div>
            <div className="border border-border bg-card p-4 rounded-none">
              <p className="font-mono text-sm">
                <span className="text-accent"># 2.</span> Click any template to view details, variants, and examples
              </p>
            </div>
            <div className="border border-border bg-card p-4 rounded-none">
              <p className="font-mono text-sm">
                <span className="text-accent"># 3.</span> Use the copy button to get the system message
              </p>
            </div>
            <div className="border border-border bg-card p-4 rounded-none">
              <p className="font-mono text-sm">
                <span className="text-accent"># 4.</span> Integrate into your API calls or applications
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
