import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { ObjectId } from "mongodb";
import { validateBody, pickFields, promptFields } from "../lib/validation";

let server: MongoMemoryReplSet;
let database: typeof import("../data/db");
let prompts: typeof import("../lib/prompts-db");
let chats: typeof import("../lib/chats-db");
let access: typeof import("../lib/prompt-access");
const owner = new ObjectId().toString();
before(async () => {
  server = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.BETTER_AUTH_SECRET = "test-only-secret-for-regressions-1234567890";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.MONGODB_URI = server.getUri("regression");
  database = await import("../data/db");
  prompts = await import("../lib/prompts-db");
  chats = await import("../lib/chats-db");
  access = await import("../lib/prompt-access");
  await (await import("../lib/db-indexes")).ensureIndexes();
}, { timeout: 600000 });
after(async () => { await database?.client.close(); await server?.stop(); });

test("database respects URI name", () => assert.equal(database.db.databaseName, "regression"));
test("unscoped lists and direct access protect private prompts", async () => {
  const privatePrompt = await prompts.createPrompt({ title: "private", content: "secret", authorId: owner, authorName: "Owner" });
  const publicPrompt = await prompts.createPrompt({ title: "public", content: "hello", isPublic: true, authorId: owner, authorName: "Owner" });
  const list = await prompts.getPrompts({});
  assert.ok(!list.prompts.some(p => p.id === privatePrompt.id));
  assert.ok(list.prompts.some(p => p.id === publicPrompt.id));
  assert.equal(await access.canReadPrompt(privatePrompt), false);
  assert.equal(await access.canReadPrompt(privatePrompt, owner), true);
  assert.equal(await access.canReadPrompt(privatePrompt, "other"), false);
  assert.equal((await prompts.getPrompts({ search: "[", limit: -2, page: -1 })).total, 0);
});
test("updates cannot replace ownership, official status, or counters", async () => {
  const prompt = await prompts.createPrompt({ title: "protected", content: "text", authorId: owner, authorName: "Owner" });
  const update = { title: "changed", authorId: "attacker", isOfficial: true, likes: 999 };
  const changed = await prompts.updatePrompt(prompt.id, owner, update);
  assert.equal(changed?.title, "changed");
  assert.equal(changed?.authorId, owner);
  assert.equal(changed?.isOfficial, false);
  assert.equal(changed?.likes, 0);
  assert.deepEqual(pickFields(update, promptFields), { title: "changed" });
});
test("concurrent likes remain consistent", async () => {
  const prompt = await prompts.createPrompt({ title: "likes", content: "text", authorId: owner, authorName: "Owner" });
  await Promise.all(Array.from({ length: 6 }, (_, i) => prompts.toggleLike(prompt.id, `liker-${i}`)));
  assert.equal((await prompts.getPromptById(prompt.id))?.likes, 6);
  await Promise.all(Array.from({ length: 6 }, (_, i) => prompts.toggleLike(prompt.id, `liker-${i}`)));
  assert.equal((await prompts.getPromptById(prompt.id))?.likes, 0);
  assert.equal(await database.db.collection("prompt_likes").countDocuments({ promptId: prompt.id }), 0);
  await Promise.all(Array.from({ length: 4 }, () => prompts.toggleLike(prompt.id, "same-user")));
  assert.equal((await prompts.getPromptById(prompt.id))?.likes, 0);
});
test("chats preserve context and reject ownership changes and malformed IDs", async () => {
  const chat = await chats.createChat(owner, { contextFiles: [{ id: "file", name: "notes", content: "context" }] });
  const updated = await chats.updateChat(chat.id, owner, { title: "renamed", userId: "attacker" } as Parameters<typeof chats.updateChat>[2]);
  assert.equal(updated?.userId, owner);
  assert.equal((await chats.getChatWithMessages(chat.id, owner))?.contextFiles?.[0].content, "context");
  assert.equal(await chats.updateChat("invalid", owner, {}), null);
  assert.equal(await chats.deleteChat("invalid", owner), false);
  await assert.rejects(chats.createMessage(chat.id, "attacker", "user", "bad"));
});
test("input validation rejects malformed fields and unsafe image types", () => {
  assert.ok(validateBody(null, "prompt"));
  assert.ok(validateBody({ title: {}, content: "x" }, "prompt", true));
  assert.ok(validateBody({ isPublic: "false" }, "prompt"));
  assert.ok(validateBody({ resultImageUrl: "data:image/svg+xml;base64,AAAA" }, "prompt"));
  assert.ok(validateBody({ contextFiles: [null] }, "chat"));
  assert.equal(validateBody({ title: "title", content: "text", isPublic: false }, "prompt", true), null);
});
test("account removal deletes the actual auth ID and related app records", async () => {
  const id = new ObjectId();
  const userId = id.toString();
  await database.db.collection("user").insertOne({ _id: id, email: "delete@example.com" });
  await database.db.collection("session").insertOne({ userId: id });
  await database.db.collection("account").insertOne({ userId });
  await database.db.collection("user_settings").insertOne({ userId, openaiKey: "secret" });
  const prompt = await prompts.createPrompt({ title: "delete", content: "text", authorId: userId, authorName: "Delete" });
  const chat = await chats.createChat(userId, {});
  await chats.createMessage(chat.id, userId, "user", "hello");
  assert.equal(await (await import("../lib/users-db")).deleteUserData(userId), true);
  assert.equal(await database.db.collection("user").countDocuments({ _id: id }), 0);
  assert.equal(await prompts.getPromptById(prompt.id), null);
  assert.equal(await database.db.collection("session").countDocuments({ userId: id }), 0);
  for (const name of ["account", "user_settings", "chats", "messages"]) assert.equal(await database.db.collection(name).countDocuments({ userId }), 0);
});

test("prompts from removed team workspaces stay private to their author until published", async () => {
  const other = new ObjectId().toString();
  const prompt = await prompts.createPrompt({ title: "legacy team", content: "secret", authorId: owner, authorName: "Owner" });
  const teamId = new ObjectId().toString();
  await database.db.collection("prompts").updateOne({ _id: new ObjectId(prompt.id) }, { $set: { teamId, type: "ai-skill" } });
  await database.db.collection("team_members").insertOne({ teamId, userId: other, role: "member" });
  const saved = await prompts.getPromptById(prompt.id);
  assert.ok(saved);
  assert.equal(access.canReadPrompt(saved, other), false);
  assert.equal(access.canReadPrompt(saved, owner), true);
  const listed = async (options: Parameters<typeof prompts.getPrompts>[0]) => (await prompts.getPrompts(options)).prompts.some(p => p.id === prompt.id);
  assert.equal(await listed({}), false);
  assert.equal(await listed({ userId: owner, limit: 100 }), true);
  await prompts.updatePrompt(prompt.id, owner, { isPublic: true });
  assert.equal(await listed({ tab: "community", limit: 100 }), true);
});
test("authenticated API saves preserve keys and anonymous APIs protect private drafts", async () => {
  const { auth } = await import("../lib/auth");
  const { NextRequest } = await import("next/server");
  const signup = await auth.handler(new Request("http://localhost:3000/api/auth/sign-up/email", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
    body: JSON.stringify({ name: "Tester", email: "api@example.com", password: "test-password-12345" }),
  }));
  assert.equal(signup.status, 200, await signup.clone().text());
  const account = await signup.json();
  const cookie = signup.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
  const settings = await import("../app/api/user/settings/route");
  const save = (body: object) => settings.POST(new NextRequest("http://localhost:3000/api/user/settings", {
    method: "POST", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify(body),
  }));
  assert.equal((await save({ openaiKey: "test-key", preferredModel: "gpt-4o" })).status, 200);
  assert.equal((await save({ preferredModel: "gemini-3-flash" })).status, 200);
  assert.equal((await database.db.collection("user_settings").findOne({ userId: account.user.id }))?.openaiKey, "test-key");
  const draft = await prompts.createPrompt({ title: "api draft", content: "private", authorId: account.user.id, authorName: "Tester" });
  const detail = await import("../app/api/prompts/[id]/route");
  const result = await detail.GET(new NextRequest(`http://localhost:3000/api/prompts/${draft.id}`), { params: Promise.resolve({ id: draft.id }) });
  assert.equal(result.status, 404);
  const listing = await import("../app/api/prompts/route");
  const listed = await (await listing.GET(new NextRequest("http://localhost:3000/api/prompts"))).json();
  assert.ok(!listed.prompts.some((p: { id: string }) => p.id === draft.id));
  const bad = await detail.PATCH(new NextRequest(`http://localhost:3000/api/prompts/${draft.id}`, { method: "PATCH", headers: { Cookie: cookie }, body: "null" }), { params: Promise.resolve({ id: draft.id }) });
  assert.equal(bad.status, 400);
});

test("AI endpoints reject malformed payloads before contacting a provider", async () => {
  const { NextRequest } = await import("next/server");
  for (const route of [await import("../app/api/guest/stream/route"), await import("../app/api/prompts/generate/route"), await import("../app/api/prompts/improve/route")]) {
    const result = await route.POST(new NextRequest("http://localhost:3000/api/test", { method: "POST", body: "null" }));
    assert.equal(result.status, 400);
  }
});

test("skills keep their type and use cases are only visible to the author", async () => {
  const viewer = new ObjectId().toString();
  const skill = await prompts.createPrompt({ title: "skill", content: "text", type: "ai-skill", useCase: "internal details", isPublic: true, authorId: owner, authorName: "Owner" });
  const saved = await prompts.getPromptById(skill.id);
  assert.ok(saved);
  assert.equal(saved.type, "ai-skill");
  assert.equal(access.forViewer(saved, owner).useCase, "internal details");
  assert.equal(access.forViewer(saved, viewer).useCase, undefined);
  assert.equal(access.forViewer(saved).useCase, undefined);
  const find = async (options: Parameters<typeof prompts.getPrompts>[0]) => (await prompts.getPrompts({ ...options, limit: 100 })).prompts.find(p => p.id === skill.id);
  assert.equal((await find({ tab: "community" }))?.useCase, undefined);
  assert.equal((await find({ userId: owner }))?.useCase, "internal details");
  assert.equal((await find({ tab: "community" }))?.type, "ai-skill");
  assert.ok(validateBody({ type: "task-template" }, "prompt"));
});

test("chat lists and autosaves leave out large context files, and keep them stored", async () => {
  const contextFiles = [{ id: "1", name: "a.txt", content: "x".repeat(1000) }];
  const user = new ObjectId().toString();
  const chat = await chats.createChat(user, { title: "files", systemPromptSnapshot: "prompt", contextFiles });
  await chats.createChat(user, { title: "empty" });
  const list = await chats.getChats(user);
  assert.equal(JSON.stringify(list).includes("xxx"), false);
  assert.deepEqual(Object.fromEntries(list.map(c => [c.title, c.hasPrompt])), { files: true, empty: false });
  assert.equal((await chats.updateChat(chat.id, user, { systemPromptSnapshot: "new" }))?.contextFiles, undefined);
  const full = await chats.getChatWithMessages(chat.id, user);
  assert.deepEqual(full?.contextFiles, contextFiles);
  assert.equal(full?.systemPromptSnapshot, "new");
});

test("home page previews only include public prompts and never their text", async () => {
  const hidden = await prompts.createPrompt({ title: "hidden preview", content: "secret text", authorId: owner, authorName: "Owner" });
  const shown = await prompts.createPrompt({ title: "shown preview", content: "secret text", isPublic: true, authorId: owner, authorName: "Owner" });
  const previews = await prompts.getPromptPreviews("community", 100);
  assert.ok(previews.some(p => p.id === shown.id));
  assert.ok(!previews.some(p => p.id === hidden.id));
  assert.equal(JSON.stringify(previews).includes("secret text"), false);
});

test("AI requests on the site's key are limited per guest and per user", async () => {
  const { limitAIUse } = await import("../lib/ai-limits");
  const from = (ip: string) => new Request("http://localhost:3000", { headers: { "x-forwarded-for": ip } });
  // At the same time, so a burst cannot slip past the count.
  const results = await Promise.all(Array.from({ length: 15 }, () => limitAIUse(from("203.0.113.5, 10.0.0.1"))));
  assert.equal(results.filter(r => r === null).length, 10);
  const denied = results.find(r => r !== null);
  assert.equal(denied?.status, 429);
  assert.match((await denied!.json()).error, /Sign in/);
  assert.ok(Number(denied!.headers.get("retry-after")) > 0);
  assert.equal(await limitAIUse(from("203.0.113.6")), null);
  assert.equal(await limitAIUse(from("203.0.113.5"), owner), null);
  process.env.AI_USER_DAILY_LIMIT = "1";
  assert.match((await (await limitAIUse(from("203.0.113.5"), owner))!.json()).error, /own API key/);
  delete process.env.AI_USER_DAILY_LIMIT;
  assert.equal(await limitAIUse(from("203.0.113.5"), undefined, { geminiKey: "own" } as Parameters<typeof limitAIUse>[2]), null);
  assert.equal(JSON.stringify(await database.db.collection("ai_usage").find().toArray()).includes("203.0.113"), false);
});

test("guest addresses are grouped by connection", async () => {
  const { clientAddress } = await import("../lib/ai-limits");
  const ip = (value: string) => clientAddress(new Headers({ "x-forwarded-for": value }));
  assert.equal(ip("2001:db8:1:2:3:4:5:6"), ip("2001:0db8:0001:0002::9"));
  assert.notEqual(ip("2001:db8:1:2::1"), ip("2001:db8:1:3::1"));
  assert.equal(ip("::ffff:203.0.113.5"), "203.0.113.5");
});

test("every AI endpoint refuses a guest who is out of requests", async () => {
  const { NextRequest } = await import("next/server");
  process.env.AI_GUEST_DAILY_LIMIT = "0";
  const body = JSON.stringify({ content: "x", description: "x", prompt: "x", mode: "create", kind: "ai-skill", useCase: "x" });
  const calls: [string, { POST: (r: InstanceType<typeof NextRequest>) => Promise<Response> }, string][] = [
    ["guest", await import("../app/api/guest/stream/route"), JSON.stringify({ content: "x" })],
    ["generate", await import("../app/api/prompts/generate/route"), body],
    ["refine", await import("../app/api/prompts/improve/route"), body],
    ["improve", await import("../app/api/improve/route"), body],
  ];
  for (const [name, route, payload] of calls) {
    const result = await route.POST(new NextRequest("http://localhost:3000/api/test", { method: "POST", body: payload }));
    assert.equal(result.status, 429, name);
  }
  delete process.env.AI_GUEST_DAILY_LIMIT;
});

test("an index the database refuses does not take the site down", async () => {
  const settings = database.db.collection("user_settings");
  await settings.dropIndex("userId_1");
  await settings.insertMany([{ userId: "duplicate" }, { userId: "duplicate" }]);
  // A separate copy of the module, as on a newly started server.
  const path = require.resolve("../lib/db-indexes");
  const cached = require.cache[path];
  delete require.cache[path];
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- a dynamic import would return the cached copy
    await (require(path) as typeof import("../lib/db-indexes")).ensureIndexes();
    assert.equal((await settings.indexes()).some(index => index.name === "userId_1"), false);
  } finally {
    require.cache[path] = cached;
    await settings.deleteMany({ userId: "duplicate" });
    await settings.createIndex({ userId: 1 }, { unique: true });
  }
});
