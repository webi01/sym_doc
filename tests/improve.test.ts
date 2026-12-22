import { test } from "node:test";
import assert from "node:assert/strict";
import { applyEdits, locateEdits, parseImproveReply, parseImproveRequest, buildImproveMessages, type ImproveRequest } from "../lib/improve";
import { detectKind, normalizeKind, skillName } from "../lib/prompt-kind";
import { extractVariables, fillVariables } from "../lib/variables";

const original = "You are a support agent.\nBe helpful.\nAnswer refunds.\nBe brief.";
const request = (extra: Partial<ImproveRequest> = {}): ImproveRequest => ({
  mode: "improve", kind: "system-message", content: original, useCase: "shop", problem: "", answers: "", pastProblems: [], ...extra,
});
const refund = { find: "Answer refunds.", replace: "Answer refunds.\nNever promise a refund.", reason: "r" };
const brief = { find: "Be brief.", replace: "Use at most 3 sentences.", reason: "b" };

test("edits apply independently and rejected ones leave the original intact", () => {
  const edits = locateEdits(original, [brief, refund]);
  assert.equal(edits.length, 2);
  assert.equal(edits[0].insert, "\nNever promise a refund.");
  assert.equal(applyEdits(original, edits), "You are a support agent.\nBe helpful.\nAnswer refunds.\nNever promise a refund.\nUse at most 3 sentences.");
  assert.equal(applyEdits(original, edits, new Set([0])), original.replace("Be brief.", "Use at most 3 sentences."));
  assert.equal(applyEdits(original, edits, new Set([0, 1])), original);
});
test("ambiguous, missing, unchanged and overlapping edits are dropped", () => {
  const edits = locateEdits(original, [
    { find: "Be ", replace: "x", reason: "" },
    { find: "nope", replace: "x", reason: "" },
    { find: "Be brief.", replace: "Be brief.", reason: "" },
    { find: "Be helpful.\nAnswer refunds.", replace: "Gone.", reason: "" },
    { find: "Answer refunds.", replace: "Refuse.", reason: "" },
  ]);
  assert.equal(edits.length, 1);
  assert.equal(edits[0].replace, "Gone.");
});
test("replies are parsed, and unusable ones are failures rather than 'no changes'", () => {
  assert.deepEqual(parseImproveReply('```json\n{"questions":["Who?"]}\n```', request()), { questions: ["Who?"] });
  assert.deepEqual(parseImproveReply(JSON.stringify({ summary: "s", edits: [refund] }), request()), { summary: "s", edits: [refund] });
  assert.deepEqual(parseImproveReply('{"summary":"fine","edits":[]}', request()), { summary: "fine", edits: [] });
  assert.equal(parseImproveReply(JSON.stringify({ edits: [{ find: "nope", replace: "x", reason: "" }] }), request()), null);
  assert.equal(parseImproveReply("Sure! Here you go", request()), null);
  assert.deepEqual(parseImproveReply('{"questions":["Which tools?"]}', request({ mode: "create" })), { questions: ["Which tools?"] });
  assert.deepEqual(parseImproveReply('You output {"a": 1}', request({ mode: "create" })), { content: 'You output {"a": 1}' });
});
test("requests are validated and carry the use case to the model", () => {
  assert.equal(typeof parseImproveRequest(null), "string");
  assert.equal(typeof parseImproveRequest({ mode: "improve", kind: "ai-skill", content: "x" }), "string");
  assert.equal(typeof parseImproveRequest({ mode: "improve", kind: "ai-skill", useCase: "x" }), "string");
  assert.equal(typeof parseImproveRequest({ mode: "create", kind: "ai-skill", useCase: "x".repeat(5000) }), "string");
  assert.equal(typeof parseImproveRequest({ mode: "create", kind: "ai-skill", useCase: "x" }), "object");
  const { system, user } = buildImproveMessages(request({ kind: "ai-skill", problem: "never triggers" }));
  assert.match(system, /SKILL\.md/);
  assert.match(user, /shop[\s\S]*never triggers[\s\S]*You are a support agent/);
});
test("skills are detected from frontmatter and legacy types are normalized", () => {
  const skill = "---\nname: weekly-report\ndescription: Use when writing reports\n---\n# Steps";
  assert.equal(detectKind(skill), "ai-skill");
  assert.equal(skillName(skill), "weekly-report");
  assert.equal(detectKind("You are helpful.\nname: x\ndescription: y"), "system-message");
  assert.equal(normalizeKind("task-template"), "system-message");
});
test("filling variables keeps placeholders without a value", () => {
  assert.deepEqual(extractVariables("{{a}} {{b}} {{a}}"), ["a", "b"]);
  assert.equal(fillVariables("{{a}} {{b}}", { a: "{{b}} $& x" }), "{{b}} $& x {{b}}");
});
