import assert from "node:assert/strict";
import { test } from "node:test";
import { safePath } from "./safe-path.ts";

test("keeps same-origin paths", () => {
  assert.equal(safePath("/protected?a=1"), "/protected?a=1");
});

test("rejects anything that leaves the origin", () => {
  for (const p of [null, "", "https://evil.com", "//evil.com", "/\\evil.com"]) {
    assert.equal(safePath(p), "/", String(p));
  }
});
