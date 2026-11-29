import test from "node:test";
import assert from "node:assert/strict";
import { keccak256, toBytes } from "viem";
import { inspectRuntimeCode } from "./verify-code.mjs";

const bytecode = "0x6000600055";
const hash = keccak256(bytecode);

test("matches the expected runtime bytecode hash", () => {
  assert.deepEqual(inspectRuntimeCode(bytecode, hash), {
    deployed: true,
    matches: true,
    actualHash: hash,
  });
});

test("reports a mismatch without treating it as a match", () => {
  const otherHash = keccak256("0x6001600055");
  assert.equal(inspectRuntimeCode(bytecode, otherHash).matches, false);
});

test("reports an address with no deployed code", () => {
  assert.deepEqual(inspectRuntimeCode("0x", hash), {
    deployed: false,
    matches: false,
    actualHash: null,
  });
});

test("rejects malformed hashes and bytecode", () => {
  assert.throws(() => inspectRuntimeCode(bytecode, "0x1234"), /32-byte/);
  assert.throws(() => inspectRuntimeCode("0xabc", hash), /bytecode|hex/);
});
