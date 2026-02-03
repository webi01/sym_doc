'use client';

import React, { ReactNode, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, Copy, AlertTriangle, Lightbulb, Info } from 'lucide-react';

interface SystemMessageLayoutProps {
  title: string;
  tags?: string[];
  status?: 'stable' | 'beta' | 'experimental';
  children: ReactNode;
}

interface SectionProps {
  title: string;
  children: ReactNode;
  variant?: 'default' | 'code' | 'callout';
  type?: 'warning' | 'note' | 'tip';
}

function copyToClipboard(text: string, setBtnState: (v: string) => void) {
  navigator.clipboard.writeText(text);
  setBtnState('copied');
  setTimeout(() => setBtnState('copy'), 2000);
}

export function Section({ title, children, variant = 'default', type }: SectionProps) {
  const [btnState, setBtnState] = useState<string>('copy');

  if (variant === 'callout') {
    const calloutConfig = {
      warning: {
        colors: 'border-l-4 border-destructive bg-destructive/5',
        icon: <AlertTriangle className="w-4 h-4 text-destructive" />,
        label: 'WARNING',
      },
      note: {
        colors: 'border-l-4 border-accent bg-accent/5',
        icon: <Info className="w-4 h-4 text-accent" />,
        label: 'NOTE',
      },
      tip: {
        colors: 'border-l-4 border-accent bg-accent/10',
        icon: <Lightbulb className="w-4 h-4 text-accent" />,
        label: 'TIP',
      },
    };

    const config = calloutConfig[type || 'note'];

    return (
      <div className={`p-4 rounded-none ${config.colors}`}>
        <div className="flex items-center gap-2 mb-2">
          {config.icon}
          <p className="text-xs font-bold text-accent">{config.label}</p>
        </div>
        <div className="text-sm text-foreground leading-relaxed ml-6">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-bold text-accent border-b border-border pb-2">
        {title}
      </h2>
      {variant === 'code' ? (
        <div className="relative">
          <pre className="p-4 bg-card border border-border overflow-x-auto text-xs leading-6 font-mono">
            <code>{children}</code>
          </pre>
          <Button
            size="sm"
            variant="outline"
            className="absolute top-2 right-2 h-7 text-xs rounded-none bg-transparent"
            onClick={() => copyToClipboard(String(children), setBtnState)}
          >
            {btnState === 'copied' ? (
              <>
                <Check className="w-3 h-3 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </>
            )}
          </Button>
        </div>
      ) : (
        <div className="text-sm text-foreground leading-relaxed space-y-2">
          {children}
        </div>
      )}
    </div>
  );
}

export function Callout({
  type = 'note',
  children,
}: {
  type?: 'warning' | 'note' | 'tip';
  children: ReactNode;
}) {
  return <Section title="" variant="callout" type={type}>{children}</Section>;
}

export function SystemMessageLayout({
  title,
  tags = [],
  status = 'stable',
  children,
}: SystemMessageLayoutProps) {
  return (
    <div className="flex-1 overflow-auto bg-background">
      <main className="max-w-4xl mx-auto p-8">
        <div className="mb-8 pb-8 border-b border-border">
          <h1 className="text-4xl font-bold text-foreground mb-4 font-mono">{title}</h1>
          <div className="flex items-center gap-3 flex-wrap">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="bg-transparent border-border text-foreground text-xs rounded-none font-mono"
              >
                {tag}
              </Badge>
            ))}
            {status && (
              <Badge
                className={`text-xs rounded-none font-mono ${
                  status === 'stable'
                    ? 'bg-accent/20 text-accent border-accent'
                    : status === 'beta'
                      ? 'bg-accent/10 text-accent border-accent'
                      : 'bg-destructive/20 text-destructive border-destructive'
                }`}
                variant="outline"
              >
                {status}
              </Badge>
            )}
          </div>
        </div>

        <div className="max-w-none space-y-6 text-foreground">
          {children}
        </div>
      </main>
    </div>
  );
}

// Export Section for use in MDX files
;
