# Backend reliability review — 2026-09-11

## Fixed

- MongoDB connections now reuse a lazy client with bounded connection timeouts. Failed startup connections no longer permanently poison authentication through a cached rejected promise.
- Database selection respects `MONGODB_DB`, then the URI database, with the historical `symdoc` fallback when the URI has no database path. Seed and application database selection now agree; seeding reads `.env.local`.
- Index initialization is shared, awaited, and retryable after failure. Added a unique user-settings index to prevent competing upserts from creating multiple settings documents.
- Unscoped prompt lists exclude private drafts and team workspaces. Detail pages, JSON, screenshots, likes, copies, and reports enforce prompt read access.
- Prompt and chat updates allow only editable fields; clients cannot replace ownership, official status, or counters. Request validation rejects malformed fields, invalid IDs, unsafe image types, and uploads above 3 MiB.
- Prompt searches treat input as literal text and pagination is bounded. Private response caching no longer delays visibility of saved changes or retains private screenshots for a year.
- Likes, prompt deletion, chat/message writes, team creation/deletion, and account cleanup use transactions. Concurrent likes maintain consistent counters. Team member creation cannot assign a second owner.
- Account deletion now targets the actual MongoDB auth ID and removes associated application records. Export queries use `authorId`, matching the prompt schema.
- Partial settings saves preserve omitted or masked API keys. New chats preserve context files and message creation checks ownership.
- AI fallback uses the appropriate provider's default model. SSE parsing preserves split UTF-8 and final events and surfaces provider errors instead of silently treating them as successful empty responses.
- Protected routes redirect to the existing `/auth/login` page. Login/register reject external redirect destinations. Cookie presence no longer prevents access to login. Migrated the Next middleware convention to `proxy.ts`.
- Removed module-global chat caches that could outlive a user's workspace. Fixed lint errors, including random values generated during homepage rendering.
- Updated Next.js and Better Auth, patched transitive dependencies, and synchronized npm and Bun lockfiles. Added a Bun-compatible esbuild security override and Node version requirement.

## Validation

- `npm test`: 14 passing tests against an isolated MongoDB replica set, including actual authentication and settings API calls, concurrent likes, privacy, deletion, streaming, and redirects.
- `npm run build`: passed compilation, TypeScript, and page generation.
- `npm run lint`: zero errors; 60 warnings remain, primarily unused declarations and hook dependencies. This is not a warning-free result.
- npm dependency audit: zero reported vulnerabilities after the final lockfile update.
- Configured database: read-only checks confirmed connectivity and transaction support. No duplicate key groups were found in `user_settings`, `prompt_likes`, or `team_members`. These checks did not alter application records.

## Deployment and remaining limits

Use MongoDB Atlas or a replica set: transactional writes require it. Existing deployments whose URI names a different database but whose data was historically stored in `symdoc` should set `MONGODB_DB=symdoc` before deploying. No data migration was performed.

No deployment or paid AI-provider request was made. Live OAuth, full browser workflows, production load, and failure recovery against the deployed application still need end-to-end validation. These changes fix the confirmed issues covered by this review; they are not a guarantee that the entire application is bug-free.
