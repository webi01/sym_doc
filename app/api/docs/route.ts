import { promises as fs } from 'fs';
import path from 'path';

interface DocItem {
  title: string;
  href: string;
  category: string;
}

async function generateDocsList(): Promise<DocItem[]> {
  const docsDir = path.join(process.cwd(), 'docs');
  const docs: DocItem[] = [];

  try {
    const categories = await fs.readdir(docsDir);

    for (const category of categories) {
      const categoryPath = path.join(docsDir, category);
      const stat = await fs.stat(categoryPath);

      if (!stat.isDirectory()) continue;

      const files = await fs.readdir(categoryPath);

      for (const file of files) {
        if (!file.endsWith('.mdx')) continue;

        const filePath = path.join(categoryPath, file);
        const content = await fs.readFile(filePath, 'utf-8');

        // Extract title from frontmatter
        const titleMatch = content.match(/title:\s*["']([^"']+)["']/);
        const title = titleMatch ? titleMatch[1] : file.replace('.mdx', '');

        docs.push({
          title,
          href: `/docs/${category}/${file.replace('.mdx', '')}`,
          category,
        });
      }
    }
  } catch {
    // Directory may not exist yet, return empty list
  }

  return docs;
}

export async function GET() {
  const docs = await generateDocsList();
  return Response.json(docs);
}
