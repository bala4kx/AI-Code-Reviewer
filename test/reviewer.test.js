import test from "node:test";
import assert from "node:assert/strict";
import { buildReviewPrompt, parseReviewResponse } from "../src/reviewer.js";

test("buildReviewPrompt includes filename and code", () => {
  const prompt = buildReviewPrompt({ code: "let x = 1;", language: "javascript", filename: "a.js" });
  assert.match(prompt, /a\.js/); assert.match(prompt, /let x = 1/);
});
test("parseReviewResponse validates and orders findings", () => {
  const result = parseReviewResponse(JSON.stringify({ summary: "Two issues", findings: [
    { severity: "low", line: 2, title: "Style", explanation: "x", suggestion: "y" },
    { severity: "high", line: 1, title: "Bug", explanation: "x", suggestion: "y" }
  ] }), 2);
  assert.equal(result.findings[0].severity, "high");
});
test("parseReviewResponse rejects out-of-range lines", () => {
  assert.throws(() => parseReviewResponse('{"summary":"x","findings":[{"severity":"low","line":9,"title":"x","explanation":"x","suggestion":"x"}]}', 1));
});
