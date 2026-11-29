import test from "node:test";
import assert from "node:assert/strict";
import { parseNetwork, parseTokenId } from "./parse.mjs";

test("parses decimal token IDs as bigint", () => {
  assert.equal(parseTokenId("0"), 0n);
  assert.equal(parseTokenId("9007199254740993"), 9007199254740993n);
});

test("rejects malformed token IDs", () => {
  for (const value of ["", "-1", "1.2", "01", "1e3", " 2"]) {
    assert.throws(() => parseTokenId(value));
  }
});

test("accepts supported Base networks", () => {
  assert.equal(parseNetwork("base"), "base");
  assert.equal(parseNetwork("base-sepolia"), "base-sepolia");
  assert.equal(parseNetwork(), "base-sepolia");
});

test("rejects unsupported networks", () => {
  assert.throws(() => parseNetwork("ethereum"));
});
