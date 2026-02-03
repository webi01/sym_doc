import React from "react"
import { SystemMessageLayout } from '@/components/system-message-layout';
import { promises as fs } from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';

interface DocPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

interface FrontMatter {
  title: string;
  tags?: string[];
  status?: 'stable' | 'beta' | 'experimental';
}

function parseFrontMatter(
  content: string
): { frontMatter: FrontMatter; body: string } {
  const frontMatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontMatterRegex);

  if (!match) {
    return { frontMatter: { title: 'Untitled' }, body: content };
  }

  const frontMatterText = match[1];
  const body = match[2];

  const frontMatter: FrontMatter = { title: 'Untitled' };

  frontMatterText.split('\n').forEach((line) => {
    if (line.includes(':')) {
      const [key, value] = line.split(':').map((s) => s.trim());
      if (key === 'title') {
        frontMatter.title = value.replace(/["']/g, '');
      } else if (key === 'tags') {
        frontMatter.tags = value
          .replace(/[\[\]"']/g, '')
          .split(',')
          .map((t) => t.trim());
      } else if (key === 'status') {
        frontMatter.status = value as 'stable' | 'beta' | 'experimental';
      }
    }
  });

  return { frontMatter, body };
}

const mdxComponents = {
  h2: ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-2xl font-bold mt-8 mb-4 text-foreground">{children}</h2>
  ),
  h3: ({ children }: { children: React.ReactNode }) => (
    <h3 className="text-lg font-bold mt-6 mb-3 text-foreground">{children}</h3>
  ),
  p: ({ children }: { children: React.ReactNode }) => (
    <p className="text-sm leading-relaxed text-foreground mb-4">{children}</p>
  ),
  ul: ({ children }: { children: React.ReactNode }) => (
    <ul className="list-disc list-inside space-y-2 text-sm text-foreground mb-4 ml-2">{children}</ul>
  ),
  ol: ({ children }: { children: React.ReactNode }) => (
    <ol className="list-decimal list-inside space-y-2 text-sm text-foreground mb-4 ml-2">{children}</ol>
  ),
  li: ({ children }: { children: React.ReactNode }) => (
    <li className="text-sm text-foreground">{children}</li>
  ),
  code: ({ children }: { children: React.ReactNode }) => (
    <code className="bg-card px-2 py-1 rounded text-xs font-mono text-accent">{children}</code>
  ),
  pre: ({ children }: { children: React.ReactNode }) => (
    <pre className="bg-card border border-border p-4 rounded-none overflow-x-auto text-xs font-mono leading-6 mb-4">{children}</pre>
  ),
  blockquote: ({ children }: { children: React.ReactNode }) => (
    <blockquote className="border-l-4 border-accent pl-4 text-sm text-muted-foreground mb-4">{children}</blockquote>
  ),
};

export default async function DocPage({ params }: DocPageProps) {
  const { slug } = await params;

  if (!slug || slug.length < 2) {
    return notFound();
  }

  const category = slug[0];
  const docName = slug[1];
  const docPath = path.join(process.cwd(), 'docs', category, `${docName}.mdx`);

  try {
    const content = await fs.readFile(docPath, 'utf-8');
    const { frontMatter, body } = parseFrontMatter(content);

    return (
      <SystemMessageLayout
        title={frontMatter.title}
        tags={frontMatter.tags}
        status={frontMatter.status}
      >
        <MDXRemote source={body} components={mdxComponents} />
      </SystemMessageLayout>
    );
  } catch (error) {
    console.error('[v0] Failed to load doc:', { category, docName, error });
    return notFound();
  }
}

export async function generateStaticParams() {
  const docsDir = path.join(process.cwd(), 'docs');
  const params = [];

  try {
    const categories = await fs.readdir(docsDir);

    for (const category of categories) {
      const categoryPath = path.join(docsDir, category);
      const stat = await fs.stat(categoryPath);

      if (!stat.isDirectory()) continue;

      const files = await fs.readdir(categoryPath);

      for (const file of files) {
        if (!file.endsWith('.mdx')) continue;

        params.push({
          slug: [category, file.replace('.mdx', '')],
        });
      }
    }
  } catch {
    // Docs directory may not exist
  }

  return params;
}
