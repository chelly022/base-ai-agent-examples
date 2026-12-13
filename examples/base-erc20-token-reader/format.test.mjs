import test from "node:test";
import assert from "node:assert/strict";
import { formatTokenAmount } from "./format.mjs";

test("formats whole and fractional token balances", () => {
  assert.equal(formatTokenAmount(123456789n, 6), "123.456789");
  assert.equal(formatTokenAmount(1000000n, 6), "1");
  assert.equal(formatTokenAmount(42n, 0), "42");
});

test("preserves leading fractional zeroes and trims trailing zeroes", () => {
  assert.equal(formatTokenAmount(1005n, 3), "1.005");
  assert.equal(formatTokenAmount(5n, 6), "0.000005");
});

test("rejects invalid amounts and decimal counts", () => {
  assert.throws(() => formatTokenAmount(-1n, 18), /non-negative bigint/);
  assert.throws(() => formatTokenAmount(1, 18), /non-negative bigint/);
  assert.throws(() => formatTokenAmount(1n, -1), /decimals/);
  assert.throws(() => formatTokenAmount(1n, 256), /decimals/);
});
