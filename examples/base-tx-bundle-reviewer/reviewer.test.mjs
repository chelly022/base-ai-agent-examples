import test from "node:test";
import assert from "node:assert/strict";
import { validateTransaction, reviewBundle } from "./reviewer.mjs";

test("accepts a structurally valid Base transaction", () => {
  const r = validateTransaction({ to: "0x1111111111111111111111111111111111111111", value: "0x10", data: "0x", chainId: "0x2105", gas: "0x5208" });
  assert.equal(r.valid, true);
  assert.deepEqual(r.errors, []);
});

test("rejects malformed destination and non-hex calldata", () => {
  const r = validateTransaction({ to: "0x123", data: "hello" });
  assert.equal(r.valid, false);
  assert.equal(r.errors.length, 2);
});

test("flags inconsistent data and input fields", () => {
  const r = validateTransaction({ data: "0xab", input: "0xcd" });
  assert.ok(r.errors.includes("data and input fields disagree"));
});

test("checks priority fee does not exceed max fee", () => {
  const r = validateTransaction({ maxFeePerGas: "0x5", maxPriorityFeePerGas: "0x6" });
  assert.ok(r.errors.includes("maxPriorityFeePerGas exceeds maxFeePerGas"));
});

test("bundle summary totals values and flags wrong chain", () => {
  const r = reviewBundle([{ value: "0x10", chainId: "0x1" }, { value: "0x20", chainId: "0x2105" }], 8453);
  assert.equal(r.transactionCount, 2);
  assert.equal(r.totalValueWei, "48");
  assert.equal(r.chainMismatch, true);
  assert.equal(r.validCount, 2);
});

test("requires a non-empty transaction array", () => {
  assert.throws(() => reviewBundle([]), /non-empty array/);
});
