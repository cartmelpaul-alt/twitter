import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MAX_POST_LENGTH,
  postLength,
  validatePostContent,
} from "@/lib/post-content";

test("accepts a normal post and trims it", () => {
  assert.deepEqual(validatePostContent("  hello  "), {
    ok: true,
    content: "hello",
  });
});

test("rejects empty, whitespace-only and non-string input", () => {
  for (const value of ["", "   \n ", null, undefined, 42]) {
    assert.equal(validatePostContent(value).ok, false);
  }
});

test("allows exactly 280 characters and rejects 281", () => {
  assert.equal(validatePostContent("a".repeat(MAX_POST_LENGTH)).ok, true);
  assert.equal(validatePostContent("a".repeat(MAX_POST_LENGTH + 1)).ok, false);
});

test("counts code points, matching Postgres VARCHAR", () => {
  assert.equal(postLength("😀"), 1);
  assert.equal(validatePostContent("😀".repeat(MAX_POST_LENGTH)).ok, true);
});
