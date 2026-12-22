# SYMDOC — System Prompt Library & Refiner
## Architecture & Product Specification (v2.0)

---

## 1. Project Overview

**SYMDOC** (System Message Documentation & Refiner) is a developer-focused web studio for generating, refining, publishing, and discovering high-quality system prompts for AI agents.

The core loop starts on `/`: users bring a system prompt or a skill (or nothing), describe their use case and what goes wrong, answer short questions if needed, keep or reject each suggested edit, then copy, download, or save the result. The Chat Studio remains for longer, conversational refinement.

| Attribute | Value |
|---|---|
| Project Name | SYMDOC |
| Type | Web Application |
| Framework | Next.js 16.1.6 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Database | MongoDB via MongoDB Atlas |
| Auth | Better Auth 1.4.18 |
| Package Manager | Bun |
| Deployment | Vercel |

---

## 2. Technology Stack

### Frontend
- **Next.js 16.1.6** — App Router, Server Components, Server Actions
- **React 19.2.3**
- **Tailwind CSS v4** + `tw-animate-css`
- **Radix UI** — accessible primitives (dialogs, dropdowns, tooltips, etc.)
- **Lucide React** — icons
- **JetBrains Mono** — primary font (Google Fonts)
- **next-themes** — dark/light mode

### Backend
- **Next.js API Routes** — REST endpoints
- **MongoDB 7.1.0** — MongoDB Atlas cluster
- **Better Auth 1.4.18** — email/password auth, session management
- **Google GenAI SDK** — primary AI completions for the Chat Studio (using `@google/genai`)
- **Anthropic / OpenAI APIs** — direct HTTP-based streaming completions without SDK dependencies

### Dev Tools
- **Bun** — package manager & runtime
- **ESLint** — linting
- **TypeScript 5** — strict type checking

---

## 3. Environment Variables

```env
# MongoDB
MONGODB_URI=

# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

# AI Provider (choose one or support all three)
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
AI_MODEL=gemini-2.5-flash             # or gpt-4o / claude-3-5-sonnet-20241022

# App
NEXT_PUBLIC_APP_URL=
```

---

## 4. Database Architecture

### 4.1 Collection: `prompts`

Stores all system prompts — official, community-published, and user drafts.

```typescript
interface PromptDocument {
  _id: ObjectId;
  title: string;
  type: "system-message" | "ai-skill"; // missing or legacy values read as system-message
  useCase?: string;          // what the author uses it for; returned to the author only
  content: string;           // the actual system prompt text
  description: string;
  category: PromptCategory;  // see enum below
  isOfficial: boolean;       // true = curated by SYMDOC team
  authorId: string | null;   // null for official prompts
  authorName: string;
  isPublic: boolean;         // false = private draft
  likes: number;
  copyCount: number;
  tags: string[];
  resultImageUrl?: string;   // optional screenshot data URL showing output result
  resultImageAlt?: string;   // optional description of the result screenshot
  createdAt: number;         // unix milliseconds timestamp
  updatedAt: number;         // unix milliseconds timestamp
}

type PromptCategory =
  | "coding-agent"
  | "support-agent"
  | "research-agent"
  | "writing-agent"
  | "data-agent"
  | "general"
  | "other";
```

**Indexes:** `authorId`, `isPublic + isOfficial`, `category`, `createdAt desc`, `likes desc`

---

### 4.2 Collection: `chats`

Represents a named chat session in the Chat Studio. Each chat is tied to a user and optionally a loaded system prompt.

```typescript
interface ChatDocument {
  _id: ObjectId;
  userId: string;
  title: string;                  // user-editable name, defaults to "New Chat"
  loadedPromptId: string | null;  // reference to prompts._id
  systemPromptSnapshot: string;   // editable live copy of the prompt in this chat
  createdAt: number;              // unix milliseconds timestamp
  updatedAt: number;              // unix milliseconds timestamp
}
```

**Notes:**
- `systemPromptSnapshot` is the working copy. It starts as a copy of `loadedPromptId.content` but can diverge as the user edits it inline. Saving creates a new entry in `prompts`.
- `loadedPromptId` is for display/reference only (e.g., "Refining: Senior Code Reviewer").

**Indexes:** `userId + updatedAt desc`

---

### 4.3 Collection: `messages`

Stores all chat messages for a session.

```typescript
interface MessageDocument {
  _id: ObjectId;
  chatId: string;           // reference to chats._id
  userId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;        // unix milliseconds timestamp
}
```

**Indexes:** `chatId + createdAt asc`

---

### 4.4 Extra System Collections

#### Collection: `prompt_likes`
Tracks user likes for system prompts.
```typescript
interface PromptLikeDocument {
  _id: ObjectId;
  promptId: string;
  userId: string;
  createdAt: Date;
}
```

#### Collection: `prompt_reports`
Stores user reports submitted for public system prompts.
```typescript
interface PromptReportDocument {
  _id: ObjectId;
  promptId: string;
  userId: string;
  userEmail: string;
  reason: string;
  createdAt: Date;
}
```

#### Collection: `user_settings`
Stores account-specific API credentials for Bring Your Own Key (BYOK) execution and user configuration.
```typescript
interface UserSettingsDocument {
  _id: ObjectId;
  userId: string;
  openaiKey?: string;
  anthropicKey?: string;
  geminiKey?: string;
  preferredModel?: string;   // e.g. "gemini-2.5-flash", "gpt-4o", etc.
}
```

### 4.5 Better Auth Collections (unchanged)

`users`, `sessions`, `accounts`, `verifications` — managed by Better Auth.

---

## 5. API Routes

### Prompts

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/prompts` | Public | List prompts. Query: `?tab=official\|community\|my`, `?search=`, `?category=`, `?sort=popular\|newest\|copies`, `?page=`, `?limit=`, `?hasImage=` |
| GET | `/api/prompts/[id]` | Public | Single prompt detail |
| POST | `/api/prompts` | Required | Create prompt (draft or publish) |
| PATCH | `/api/prompts/[id]` | Required (owner) | Update title, content, description, category, isPublic, resultImageUrl, resultImageAlt |
| DELETE | `/api/prompts/[id]` | Required (owner) | Delete prompt |
| POST | `/api/prompts/[id]/like` | Required | Toggle like (increment or decrement) |
| POST | `/api/prompts/[id]/copy` | Public | Increment copy count |
| POST | `/api/prompts/[id]/report` | Required | Report a public prompt for inappropriate content |
| POST | `/api/prompts/generate` | Public/Optional Auth | Streams newly generated prompt using AI based on a description. Streams SSE data. |
| POST | `/api/improve` | Public/Optional Auth | Fits a prompt or skill to a use case. JSON in; returns `questions`, `summary` + `edits`, or `content` for a new draft. |
| POST | `/api/prompts/improve` | Public/Optional Auth | Streams an optimized/refined prompt using AI based on an input prompt. Streams SSE data. |

---

### Chats

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/chats` | Required | List user's chats (id, title, updatedAt only) |
| POST | `/api/chats` | Required | Create new chat |
| GET | `/api/chats/[id]` | Required (owner) | Get chat + messages |
| PATCH | `/api/chats/[id]` | Required (owner) | Update title or systemPromptSnapshot |
| DELETE | `/api/chats/[id]` | Required (owner) | Delete chat and all its messages |

---

### Messages / AI Completions

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/chats/[id]/messages` | Required (owner) | Append user message, stream AI reply |
| POST | `/api/guest/stream` | Public | Stream an AI completion for guest chat sessions without persisting history |

**`POST /api/chats/[id]/messages` — Request Body:**
```typescript
{
  content: string;
  systemPromptOverride?: string;
  responseFormat?: "prompt-refine";
}
```

**Behavior:**
1. Validate ownership of `chatId`.
2. Load the chat's `systemPromptSnapshot` (or use `systemPromptOverride` if provided).
3. Fetch the last N messages for context (e.g., last 20).
4. Call the AI with the loaded or overridden system prompt.
5. If `responseFormat` is `"prompt-refine"`, the backend passes instructions requesting structured `[EXPLANATION]...[/EXPLANATION]` and `[REFINED_PROMPT]...[/REFINED_PROMPT]` blocks.
6. Stream the AI response back as Server-Sent Events (`data: { content: "chunk" }`).
7. On completion, parse out the `[REFINED_PROMPT]` block if `"prompt-refine"` is active, clean the assistant's message, and persist both the user message and assistant message to the `messages` collection.
8. Update `chat.updatedAt`.

---

### User Settings (BYOK)

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/user/settings` | Required | Retrieve masked API credentials and preferred fallback model |
| POST | `/api/user/settings` | Required | Save user's own API keys (Gemini, OpenAI, Anthropic) and model preference |

---

### Authentication (Better Auth)

| Route | Description |
|---|---|
| `POST /api/auth/sign-up` | Register with email + password |
| `POST /api/auth/sign-in` | Sign in |
| `POST /api/auth/sign-out` | Sign out |
| `GET /api/auth/session` | Get current session |

---

## 6. Page Structure & Functionality

### 6.1 Home Page — `/`

**Purpose:** The main tool (`ImproveStudio`). No account needed.

- **Start:** "Improve what I have" or "Create a new one", for a system prompt or a skill, plus the use case and the problem
- **Review:** suggested edits with reasons, keep or reject each, edit by hand, improve again, copy, download `SKILL.md`, save
- **Below the start step:** official examples and new community prompts
- `/?promptId=[id]` loads a library or saved prompt. Work in progress is kept in `sessionStorage`, so it survives signing in.

---

### 6.2 Chat Studio — `/chat`

**Purpose:** The single workspace for all prompt generation and refinement. This is the core of the product.

#### Layout (Three-Panel)

```
┌──────────────────────────────────────────────────────────────────┐
│  SIDEBAR (240px)   │  CHAT PANEL (flex-1)  │  PROMPT PANEL (380px) │
│                    │                        │                        │
│  [+ New Chat]      │  Chat messages         │  System Prompt Editor  │
│  ─────────────     │                        │  ┌──────────────────┐  │
│  Chat 1 ●          │                        │  │ textarea: live   │  │
│  Chat 2            │  [user]: ...           │  │ editable prompt  │  │
│  Chat 3            │  [ai]: ...             │  └──────────────────┘  │
│                    │                        │  [AI Polish / Modes]   │
│                    │  ──────────────        │  [Save / Load]         │
│                    │  [Input + Send]        │  [Copy Payload / Drop] │
└──────────────────────────────────────────────────────────────────┘
```

**Responsive:** On mobile, Prompt Panel collapses into a drawer/sheet triggered by a toolbar button. Sidebar becomes a slide-over.

#### Sidebar (`ChatSidebar`)

- Lists all user chats ordered by `updatedAt desc`
- Active chat highlighted
- Each item: title + timestamp + kebab menu (Rename, Delete)
- "New Chat" button at top — creates a chat via `POST /api/chats`, navigates to it
- Unauthenticated users see a prompt to sign in (no chat list shown)

#### Chat Panel (`ChatPanel`)

- **Refining vs. Chat-only Mode**: Users can toggle refine mode. When refine mode is active and the system prompt is modified, the backend utilizes `responseFormat: "prompt-refine"`. The assistant responds with `[EXPLANATION]...[/EXPLANATION]` and `[REFINED_PROMPT]...[/REFINED_PROMPT]` blocks. The frontend intercepts the refined block to load it directly into the Prompt Panel, updating the workspace live while displaying a cleaned description followed by `✓ Panel updated with refined prompt.` in the chat interface.
- **Heuristic System Prompt Detection**: If the AI responds with standard text that matches instruction characteristics or "You are..." roles, the chat bubble displays a `"Looks like a system prompt"` alert with a `"Load into Panel →"` button, letting the user load it with a single click.
- **Starter Suggestions**: Dynamic starters display based on whether a system prompt is loaded (e.g., "Make it more concise", "Add few-shot examples", "Harden against jailbreaks") or empty (e.g., "Create a coding assistant prompt", "Create a customer support agent").
- **Streaming Response & Control**: Supports token-by-token streaming, a typing indicator, custom markdown blocks with copies, auto-scrolling, and retry buttons for easy repetition.

#### Prompt Panel (`PromptPanel`)

- **Interactive Variables**: Automatically parses any double curly-brace parameters (e.g. `{{variable_name}}`) in the system prompt. Renders dynamic form input fields under a collapsible "Variables" drawer, updating values in the compiled prompt output in real time.
- **AI Polish (Refinement Modes)**: A dropdown menu lets the user instantly refine their system prompt with five presets streamed using AI:
  - **General**: Optimizes clarity, structure, and robustness.
  - **Concise**: Eliminates redundant sentences and tightens instructions.
  - **Harden**: Reinforces defenses against prompt injection and jailbreaks.
  - **Few-shot**: Appends high-quality, realistic input/output examples in a `## Examples` block.
  - **XML Tags**: Machine-restructures prompt rules using structured markers (e.g. `<role>`, `<constraints>`).
- **Diff Overlay & Undo**: Displays a red (removed) / green (added) line-by-line diff comparing pre-refined and currently refined prompts. Offers a single-click "Undo" to revert the operation.
- **Version History**: Saves up to 20 local historical states (triggered before polish, generation, loading, or clears). Users can view and restore prior versions instantly.
- **Flexible Export formats**: Copy button with a dropdown supporting format payloads:
  - **Raw Text**: Copies only the prompt string.
  - **JSON**: Copies `{ "system": "..." }` wrapper.
  - **OpenAI SDK**: Generates message array boilerplate.
  - **Anthropic SDK**: Prepares Anthropic API initialization structure.
- **Screenshot Uploads**: Within the Save/Publish modal, users can upload a PNG, JPG, WEBP, or GIF screenshot (up to 3MB) displaying the prompt outputs in action. Saved as base64/data URI in MongoDB and rendered in the detail views.
- **Load / Search Modal**: Prompts are searchable and loadable directly into the editor pane.

#### How the AI Receives the System Prompt

The `POST /api/chats/[id]/messages` handler always uses the chat's `systemPromptSnapshot` as the system message. This means:

- If the prompt is empty, the AI operates with no system context (raw assistant behavior).
- If the user pastes or refines a prompt in the panel, the very next message they send will use the updated prompt automatically.
- The AI is not aware it is "inside SYMDOC" — it simply runs under whatever system prompt the user has loaded. This is intentional: users can test how their prompt actually behaves.

**SYMDOC-specific guidance** is delivered via the user's first message if they start a fresh chat with no system prompt loaded — a subtle UI hint ("Tip: Ask me to generate a system prompt for your use case") helps onboard new users.

---

### 6.3 Discover Page — `/discover`

**Purpose:** Browse and discover official and community prompts.

**Layout:**
- Sticky search bar at the top
- Tab switcher: `Official` | `Community`
- Filter row: Category dropdown, Sort (`Most Liked`, `Most Copied`, `Newest`)
- Responsive grid of `PromptCard` components (3 cols desktop, 2 cols tablet, 1 col mobile)
- Infinite scroll or paginated load-more (prefer load-more for simplicity)

**Empty states:**
- No results for search: "No prompts found for '[query]'. Try different keywords."
- Empty community tab: "No community prompts yet. Be the first to publish one!"

**PromptCard shows:** Title, description (truncated to 2 lines), author, category badge, like count, copy count, "Official" badge if applicable.

---

### 6.4 Prompt Detail — `/prompt/[id]`

**Purpose:** Full view of a single prompt with actions.

**Sections:**
- Title + metadata row (author, category, created date, likes, copies)
- Full `content` displayed in a scrollable code/pre block with syntax-friendly font
- **Action Bar:**
  - `Adapt to my use case` — opens `/?promptId=[id]` with the prompt loaded
  - `Copy Prompt` — copies to clipboard, fires `POST /api/prompts/[id]/copy`
  - `Like` (auth required) — fires `POST /api/prompts/[id]/like`
  - `Report` (auth required) — opens report modal (minimal: reason text + submit)
- If `authorId === currentUser.id`: shows `Edit` and `Delete` buttons

**Pre-render:** Statically generated with ISR (revalidate every 60s) for public/official prompts.

---

### 6.5 My Prompts — `/my-prompts`

**Auth:** Required. Redirect to `/signin?redirect=/my-prompts` if unauthenticated.

**Layout:**
- Search bar + filter (All, Drafts, Published)
- Stats row: total prompts, total likes, total copies
- Grid of `PromptCard` components with owner-specific actions

**Per-card actions (kebab menu):**
- `Open in Chat` → `/chat?promptId=[id]`
- `Edit` → inline edit mode or modal
- `Duplicate` → creates a copy as a new draft
- `Toggle Public/Private` → PATCH `isPublic`
- `Delete` → confirm dialog, then DELETE

**Empty state:** "You haven't saved any prompts yet. Start in the Chat Studio!"

---

### 6.6 Authentication Pages

**`/signin`** and **`/signup`** — Standard Better Auth email/password forms.

- Both pages redirect to `/chat` on success (or `?redirect` param destination)
- Sign-up requires email + password + optional display name
- "Forgot password" flow if supported by Better Auth config
- OAuth providers (Google) optional — add `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` if desired

---

### 6.7 About — `/about`

Static page. Product story, team, open-source links.

---

### 6.8 Support — `/support`

Static page. FAQ accordion, link to GitHub Issues, contact email.

---

### 6.9 Settings Page — `/settings`

**Auth:** Required. Redirect to `/signin?redirect=/settings` if unauthenticated.

**Purpose:** Allows users to configure Bring-Your-Own-Key (BYOK) API parameters and customize their prompt engineering fallback configuration.

**Interface Controls:**
- **API Provider Keys**: Custom inputs for Gemini, OpenAI, and Anthropic keys. Stored securely on a per-account database document (`user_settings` collection) and masked on retrieve.
- **Preferred Fallback Model**: A select dropdown to specify which model handles prompt generation, improvement, and streaming sessions (including `gemini-2.5-flash`, `gemini-2.5-pro`, `gpt-4o`, `gpt-4o-mini`, `claude-3-5-sonnet`, `claude-3-5-haiku`).
- **Operator Profile**: Standard summary metadata showing the user's display name and email.
- **System Status**: Displays visual checks showing live statuses of the MongoDB database connection and active build nodes.

---

## 7. Route Protection

```typescript
// middleware.ts
const protectedRoutes = ["/my-prompts", "/chat"];
const authRoutes = ["/signin", "/signup"];

// Logic:
// - Unauthenticated user hits /chat → allow (read-only mode, prompt to sign in for saving/history)
// - Unauthenticated user hits /my-prompts → redirect to /signin?redirect=/my-prompts
// - Authenticated user hits /signin or /signup → redirect to /chat
```

**Guest Chat Behavior:** Unauthenticated users can open `/chat` and use the AI (single session, no persistence). They see a persistent banner: "Sign in to save your chats and prompts." Chat history is not persisted for guests — it lives in React state only.

---

## 8. Component Architecture

```
components/
├── layout/
│   ├── Navbar.tsx              # top nav: logo, links, theme toggle, auth CTA
│   ├── Footer.tsx
│   └── Providers.tsx           # ThemeProvider, AuthProvider, QueryClientProvider
│
├── chat/
│   ├── ChatLayout.tsx          # three-panel shell, handles responsive collapse
│   ├── ChatSidebar.tsx         # chat list, new chat, rename/delete
│   ├── ChatPanel.tsx           # messages + input
│   ├── MessageBubble.tsx       # renders single message (markdown, streaming cursor)
│   ├── MessageInput.tsx        # textarea + send button
│   └── PromptPanel.tsx         # live system prompt editor + action buttons
│
├── prompts/
│   ├── PromptCard.tsx          # used in Discover, My Prompts, featured sections
│   ├── PromptGrid.tsx          # responsive grid wrapper with load-more
│   ├── PromptFilters.tsx       # search + category + sort controls
│   ├── SavePromptModal.tsx     # title/desc/category form before saving/publishing
│   └── LoadPromptModal.tsx     # searchable list to load a prompt into a chat
│
├── ui/                         # shadcn/radix primitives: Button, Dialog, Input, etc.
│   └── ...
│
└── improve/
    └── ImproveStudio.tsx       # improve/create flow on the first page
```

---

## 9. Data Flow: URL-Based Prompt Loading

When the user clicks "Refine in Chat" on a Prompt Detail page, or "Open in Chat" from My Prompts:

1. Navigate to `/chat?promptId=[id]`
2. `ChatLayout` reads `searchParams.promptId` on mount
3. Calls `GET /api/prompts/[id]` to fetch the prompt
4. Creates a new chat via `POST /api/chats` with:
   - `title`: `"Refining: [prompt.title]"`
   - `loadedPromptId`: `id`
   - `systemPromptSnapshot`: `prompt.content`
5. Navigates to the new chat (clears `?promptId` from URL)
6. `PromptPanel` shows the loaded prompt immediately

---

## 10. Data Models (Frontend / TypeScript)

```typescript
interface Prompt {
  id: string;
  title: string;
  content: string;
  description: string;
  category: PromptCategory;
  isOfficial: boolean;
  authorId: string | null;
  authorName: string;
  isPublic: boolean;
  likes: number;
  copyCount: number;
  tags: string[];
  createdAt: number; // unix ms
  updatedAt: number;
}

interface Chat {
  id: string;
  userId: string;
  title: string;
  loadedPromptId: string | null;
  systemPromptSnapshot: string;
  createdAt: number;
  updatedAt: number;
}

interface Message {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}
```

---

## 11. Updated File Structure

```
sym_doc/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                         # Home
│   ├── chat/
│   │   ├── [id]/
│   │   │   └── page.tsx                 # Active Chat session page
│   │   └── page.tsx                     # Chat Studio — main workspace
│   ├── discover/
│   │   └── page.tsx                     # Discover public prompts
│   ├── prompt/
│   │   └── [id]/
│   │       └── page.tsx                 # Detailed prompt page
│   ├── my-prompts/
│   │   └── page.tsx                     # User saved prompts & drafts
│   ├── settings/
│   │   └── page.tsx                     # User BYOK and profile settings
│   ├── signin/
│   │   └── page.tsx
│   ├── signup/
│   │   └── page.tsx
│   ├── about/
│   │   └── page.tsx
│   ├── support/
│   │   └── page.tsx
│   └── api/
│       ├── auth/
│       │   └── [...all]/route.ts        # Better Auth handler
│       ├── user/
│       │   └── settings/route.ts        # GET, POST keys and model selection
│       ├── guest/
│       │   └── stream/route.ts          # POST — guest message AI stream (SSE)
│       ├── prompts/
│       │   ├── route.ts                 # GET (list), POST (create)
│       │   ├── improve/route.ts         # POST — stream AI prompt refinement (SSE)
│       │   ├── generate/route.ts        # POST — stream AI prompt generation (SSE)
│       │   └── [id]/
│       │       ├── route.ts             # GET, PATCH, DELETE
│       │       ├── like/route.ts        # POST — toggle like
│       │       ├── copy/route.ts        # POST — increment copy
│       │       └── report/route.ts      # POST — report public prompt
│       └── chats/
│           ├── route.ts                 # GET (list), POST (create)
│           └── [id]/
│               ├── route.ts             # GET (chat+messages), PATCH, DELETE
│               └── messages/route.ts   # POST — append + stream AI reply (SSE)
│
├── components/                          # React Components
│   ├── chat/
│   │   ├── ChatLayout.tsx               # Three-panel outer shell
│   │   ├── ChatPanel.tsx                # Message feed, streaming cursor, refine controller
│   │   ├── ChatSidebar.tsx              # User chat history list
│   │   └── PromptPanel.tsx              # Variable parser, AI polish preset forms, diff, undo
│   ├── ui/                              # Shadcn UI primitives
│   └── ...
├── lib/
│   ├── db.ts                            # MongoDB connection singleton
│   ├── prompts-db.ts                    # Prompts CRUD helpers
│   ├── chats-db.ts                      # Chat + Message CRUD helpers
│   ├── ai.ts                            # Streaming AI wrapper (Gemini, OpenAI, Anthropic)
│   └── auth.ts                          # Better Auth backend configurations
├── types/
│   ├── prompt.ts
│   ├── chat.ts
│   └── message.ts
├── middleware.ts                         # Route protection and guest check
└── .env.local
```

---

## 12. Primary User Flows

### Flow 1 — Generate a New Prompt from Scratch
1. Open `/chat` → New Chat is created automatically (or user clicks "+ New Chat")
2. PromptPanel is empty; user types a goal in chat: *"Help me create a system prompt for a senior code reviewer"*
3. AI responds with a draft system prompt in the message
4. User copies the draft into the PromptPanel textarea (or the AI can be asked to place it there directly)
5. User sends follow-up: *"Make it stricter about TypeScript, add output format rules"*
6. AI refines — user updates PromptPanel with the improved version
7. Click `Save as New Prompt` → title/description modal → saved as draft
8. Optionally: click `Publish to Community`

### Flow 2 — Refine a Community or Official Prompt
1. Browse `/discover`, find a prompt
2. Click prompt card → `/prompt/[id]`
3. Click `Adapt to my use case` → `/?promptId=[id]`
4. Describe the use case and what goes wrong
5. Keep or reject each suggested edit
6. Copy, download, or save the result

### Flow 3 — Quick Copy (No Chat)
1. Browse `/discover` or `/prompt/[id]`
2. Click `Copy Prompt` directly
3. Paste into their own agent — done

### Flow 4 — Manage Personal Prompts
1. Go to `/my-prompts`
2. Toggle draft → published, rename, duplicate, delete
3. Open any in Chat for further refinement

---

## 13. Key UX & Edge Case Handling

| Scenario | Behavior |
|---|---|
| Guest user sends a message | Allowed; no persistence; banner to sign in |
| Guest user clicks "Save as Prompt" | Redirect to `/signin`, return to chat after |
| User deletes a chat | Confirm dialog; messages deleted; redirect to next chat or empty state |
| `systemPromptSnapshot` is empty | AI call proceeds with no system message; UI shows a subtle warning in PromptPanel |
| AI stream fails mid-response | Show error in message bubble; retry button |
| Prompt content too long (>32k tokens) | Client-side character count warning at 80% of limit |
| Loading a prompt into an active chat | Confirm dialog: "This will replace your current system prompt. Continue?" |
| Concurrent edits to PromptPanel | Debounced PATCH (500ms); no real-time multiplayer needed |

---

## 14. Non-Goals (Explicit Scope Exclusions)

- No real-time collaboration (multiplayer chat)
- No MDX/static documentation pages
- No prompt versioning history (future feature)
- No built-in agent execution / tool use (SYMDOC is for prompt authoring only)
- No payment / monetization layer in v1
- No mobile app (responsive web only)

---

*End of SYMDOC Architecture Specification v2.0*