# System Prompt Library

A developer-focused, monospace-first documentation platform for system prompts. Browse, copy, customize, and deploy production-ready system message templates for AI applications.

## Features

### Template Categories

- **Safety** — Content filters, PII redaction, jailbreak guards, and adversarial defense
- **Formatting** — Strict JSON and Markdown output enforcers for reliable parsing
- **Roles** — Expert personas including coding assistants, QA engineers, and technical reviewers
- **Utility** — Code explainers, email writers, summarizers, and more
- **API** — API spec writers, JSON schema generators, SQL query generators

### Core Functionality

- **Browse Templates** — Explore system prompts organized by category with search and filtering
- **One-Click Copy** — Copy templates instantly to clipboard
- **Customize Variants** — Modify templates for specific use cases with documented variants
- **User Authentication** — Sign up and login to save personalized workspace
- **Workspace** — Save and manage your favorite prompts
- **Dark/Light Theme** — Toggle between themes for comfortable viewing

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **UI**: React 19, Tailwind CSS 4, Radix UI
- **Authentication**: Better Auth
- **Database**: MongoDB
- **Styling**: Tailwind CSS with custom monospace design system

## Getting Started

### Prerequisites

- Node.js 18+
- Bun (recommended) or npm/yarn/pnpm
- MongoDB instance (local or cloud)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sym_doc

# Install dependencies with Bun (recommended)
bun install

# Or with npm
npm install
```

### Environment Variables

Create a `.env.local` file with the following:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/sym_doc

# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-min-32-chars
BETTER_AUTH_BASE_URL=http://localhost:3000
```

### Run Development Server

```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
bun run build
bun start
```

## Project Structure

```
sym_doc/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (auth, docs)
│   ├── auth/             # Login/Signup pages
│   ├── chat/             # Chat interface
│   ├── docs/             # Documentation pages
│   ├── workspace/        # User workspace
│   └── page.tsx          # Home page
├── components/            # React components
│   └── ui/               # Shadcn-style UI components
├── docs/                  # MDX documentation templates
│   ├── api/              # API-related prompts
│   ├── formatting/       # Output formatting prompts
│   ├── roles/            # Role-based prompts
│   ├── safety/           # Safety & security prompts
│   └── utility/          # Utility prompts
├── lib/                   # Utility functions
│   ├── auth.ts           # Auth configuration
│   └── prompts.ts        # Prompt utilities
└── types/                 # TypeScript type definitions
```

## Available Templates

### Safety
- Content Filter Guard — Blocks harmful, explicit, or policy-violating content
- PII Redaction — Removes personally identifiable information
- Jailbreak Guard — Prevents prompt injection attacks

### Formatting
- Strict JSON Output — Enforces valid JSON without markdown
- Strict Markdown Output — Structured markdown with specific rules

### Roles
- Expert Coding Assistant — Senior software engineer persona
- QA Engineer — Quality assurance and testing expert
- Technical Reviewer — Code and documentation review specialist

### Utility
- Code Explainer — Analyzes and explains code snippets
- Email Writer — Professional email composition
- Summarizer — Concise content summarization

### API
- API Spec Writer — OpenAPI/Swagger specification generation
- JSON Schema Generator — JSON Schema creation
- SQL Query Generator — SQL query construction

## License

MIT
