# SYMDOC

Bring a system prompt or a skill, or start from nothing. SYMDOC makes it fit your use case.

## Features

### Template Categories

- **Coding Agent** — Personnel reviewers, test architects, query optimizers, and security scanners
- **Writing Agent** — Documentation writers, product release managers, and prompt engineers
- **Research Agent** — Deep researchers, competitors positioning analysts, and discovery designers
- **Data Agent** — Data pipeline debuggers, query translators, and metrics interpreters
- **Support Agent** — Empathetic support desk handlers, technical triagers, and incident commanders
- **General** — Socratic tutors, Devil's advocates, and executive decision framers

### Core Functionality

- **Improve or create (`/`)** — Paste a prompt or `SKILL.md`, say what it is for and what goes wrong. SYMDOC asks short questions if it needs to, then suggests specific edits, each with a reason to keep or reject. Copy the result, download a skill as `SKILL.md`, or save it with its use case. Use cases are only visible to the author.
- **Live Chat Studio & Refine Mode** — Converse with AI under your active system prompt. With **Refine Mode** enabled, AI modifications and optimizations update your prompt editor live in real time.
- **AI Polish Presets** — Polish prompts instantly with five targeted preset optimization modes:
  - *General*: Enhance clarity, layout, and robustness.
  - *Concise*: Eliminate verbose instructions and filler language.
  - *Harden*: Add adversarial guardrails against prompt injection and jailbreaks.
  - *Few-shot*: Incorporate detailed high-quality examples in a dedicated section.
  - *XML Tags*: Restructure instructions using clean machine-readable tags.
- **Diff & Undo** — Inspect changes made by AI polishing in a line-by-line red/green diff viewer and instantly roll back using a single-click undo.
- **Dynamic Variable Extraction** — Write parameters like `{{user_name}}` or `{{preferred_language}}` and watch the panel dynamically generate input forms to compile output payloads.
- **Version History** — Automatically tracks up to 20 local historical states (e.g., before polishing or loading) for fast restoring.
- **Bring-Your-Own-Keys (BYOK)** — Custom settings panel to supply your own keys for Gemini, OpenAI, and Anthropic APIs, and select from fallback models (e.g., `gemini-2.5-flash`, `gpt-4o`, `claude-3-5-sonnet`).
- **Screenshot Proofs** — Upload optional result screenshots (up to 3MB) showcase output performance for public/community prompt cards.
- **Alternate Formats Export** — Copy system prompts directly in multiple formats, including plain text, raw JSON, OpenAI SDK schema, or Anthropic SDK message array formats.
- **Browse & Load Registry** — Explore, search, and filter official and community-published templates, and load them into your current active chat instantly.
- **Heuristic Prompt Detection** — Conversational messages containing prompt characteristics trigger an overlay banner to instantly import them into your active workspace.
- **User Authentication & Workspace** — Secure account creation and workspace management to store your prompt drafts privately or publish them to the public catalog.
- **Dark/Light Theme** — Monospace-first layout with smooth toggle support for dark and light UI viewing.

## Tech Stack

- **Framework**: Next.js 16.3.4 (App Router)
- **UI**: React 19.2.3, Radix UI
- **Authentication**: Better Auth 1.7.4
- **Database**: MongoDB via MongoDB Atlas
- **AI Integration**: Google GenAI SDK (for Gemini support) + custom direct streaming connections for Anthropic and OpenAI
- **Styling**: Tailwind CSS v4 with custom monospace design system
- **Package Manager**: Bun

## Getting Started

### Prerequisites

- Node.js 20.19+
- Bun (recommended) or npm/yarn/pnpm
- MongoDB Atlas or a local MongoDB replica set (transactions are required for related database writes)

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
MONGODB_URI=mongodb://localhost:27017/sym_doc?replicaSet=rs0
# Optional explicit database override:
# MONGODB_DB=symdoc

# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-min-32-chars
BETTER_AUTH_URL=http://localhost:3000

# AI Provider Keys (at least one is required)
GEMINI_API_KEY=your-gemini-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
OPENAI_API_KEY=your-openai-api-key

# Daily AI requests on the keys above, per guest and per signed-in user.
# Users with their own key are not limited. Defaults: 10 and 100.
# AI_GUEST_DAILY_LIMIT=10
# AI_USER_DAILY_LIMIT=100

# Fallback AI Model configuration
AI_MODEL=gemini-3-flash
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
├── app/                      # Next.js App Router pages
│   ├── api/                 # API routes (prompts, chats, auth, user settings, guest streaming)
│   ├── chat/                # Live Chat Studio workspace
│   ├── discover/            # Discover/Browse prompt registry
│   ├── my-prompts/          # User-saved personal prompts & drafts
│   ├── prompt/[id]/         # Detailed view for single prompts
│   ├── settings/            # Masked BYOK and fallback model settings
│   ├── signin/ & signup/    # Authentication templates
│   ├── about/ & support/    # Information & static pages
│   └── page.tsx             # Improve or create a prompt or skill
├── components/               # React components
│   ├── chat/                # Live Chat, Prompt panels, variables drawer, versions, and lists
│   ├── improve/             # Improve/create flow on the first page
│   ├── ui/                  # Monospace-first customized design primitives
│   └── ...
├── docs/                     # Documentation and specifications
│   └── project-architecture.md
├── lib/                      # Common helpers and server connectors
│   ├── ai.ts                # Custom streaming AI adapters (Gemini, OpenAI, Anthropic)
│   ├── auth.ts              # Better Auth configuration
│   ├── auth-client.ts       # Better Auth client library
│   ├── chats-db.ts          # Chats and messages db adapter
│   ├── improve.ts           # Improve requests, AI reply parsing, and applying edits
│   ├── prompts-db.ts        # System prompts CRUD and query helpers
│   └── utils.ts             # Tailwind class utilities
└── types/                    # TypeScript schema definitions
```

## Available Templates (Seeded in Catalog)

### Coding Agent
- **Senior Code Reviewer** — Battle-tested TS/React review covering performance, security, and accessibility
- **Test Suite Architect** — Generates complete spec-ready unit test suites using Jest or Vitest
- **SQL Query Optimizer** — Evaluates bottlenecks and rewrites slow relational database queries
- **API Design Consultant** — Formulates REST or GraphQL interfaces following REST/OpenAPI 3.1 specs
- **Security Vulnerability Scanner** — Scans logic for OWASP Top 10 breaches and secrets leakage

### Writing Agent
- **Technical Documentation Writer** — Produces professional-grade READMEs and API technical reference guides
- **Product Announcement Writer** — Formulates changelogs, marketing announcements, and release notes
- **Prompt Engineer** — Critiques, optimizes, and builds highly robust instructions for LLMs

### Research Agent
- **Deep Research Analyst** — Prepares rigorous research reports with confidence scoring and source checks
- **Competitive Intelligence Analyst** — Outlines business SWOT models, feature comparisons, and positioning

### Data Agent
- **Data Pipeline Debugger** — Triage and resolve broken ETL steps, timezone shifts, and schema drift
- **Business Metrics Interpreter** — Compiles raw KPI numbers into highly readable business narrative tables

### Support Agent
- **Tier-1 Customer Support Agent** — Empathetic, structured ticket responses with clear escalation logic
- **Technical Support Engineer** — Deep technical troubleshooting flows bridging development and support teams

### General
- **Socratic Tutor** — Teaches complex engineering concepts through adaptive questioning loops
- **Devil's Advocate** — Steelmans opposing perspectives to stress-test logical theories
- **Executive Decision Framer** — Structures critical choices into tradeoff criteria matrices

---

### Community Highlights
- **Git Commit Message Writer** — Builds conventional-compliant commits from active diffs
- **Code Explainer for Onboarding** — Explains complex features using clean intuitive mental models
- **Regex Builder & Explainer** — Crafts annotated regular expressions from English specifications
- **Meeting Notes Distiller** — Distills transcripts into clean action items and decisions
- **Cold Email Personalizer** — Personalizes warm B2B cold-outreach campaigns with critique
- **PRD Writer** — Drafts strict product requirements documents with testable acceptance criteria
- **SQL to Natural Language** — Translates obscure SQL operations into plain business explanations
- **Incident Response Commander** — Guides production triage following high-severity blameless incident runbooks
- **System Design Interviewer** — Conducts mock staff-level system architecture interview loops

## License

MIT

## Database maintenance

The app and seed script use the database named in `MONGODB_URI`, unless `MONGODB_DB` is set. URIs without a database path continue to use `symdoc`. Earlier versions always used `symdoc`; existing deployments should set `MONGODB_DB=symdoc` to keep using their existing data. Changing the setting does not migrate data.

Indexes are initialized on API access and an index the database refuses is logged ("Index not created") and retried while the site keeps working. If the unique `user_settings.userId` index fails, inspect and consolidate duplicate settings documents before retrying; credentials are never automatically discarded. Keep MongoDB replica-set transactions enabled for atomic chat, prompt, like, and account operations.

Run `npm run typecheck`, `npm test`, and `npm run lint` before deployment. The seed command reads `.env.local` before `.env`.
