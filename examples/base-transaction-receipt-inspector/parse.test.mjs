import test from "node:test";
import assert from "node:assert/strict";
import {
  parseNetwork,
  parseTransactionHash,
  summarizeReceipt,
} from "./parse.mjs";

test("accepts supported Base networks and defaults to Base Sepolia", () => {
  assert.equal(parseNetwork("base"), "base");
  assert.equal(parseNetwork("base-sepolia"), "base-sepolia");
  assert.equal(parseNetwork(), "base-sepolia");
});

test("rejects unsupported networks", () => {
  assert.throws(() => parseNetwork("ethereum"));
});

test("accepts a 32-byte transaction hash", () => {
  const hash = `0x${"a".repeat(64)}`;
  assert.equal(parseTransactionHash(hash), hash);
});

test("rejects malformed transaction hashes", () => {
  for (const value of ["", "0x1234", "a".repeat(64), `0x${"g".repeat(64)}`]) {
    assert.throws(() => parseTransactionHash(value));
  }
});

test("summarizes receipt values with bigint-safe fee and confirmations", () => {
  const receipt = {
    transactionHash: `0x${"a".repeat(64)}`,
    status: "success",
    blockNumber: 100n,
    from: "0x0000000000000000000000000000000000000001",
    to: "0x0000000000000000000000000000000000000002",
    contractAddress: null,
    gasUsed: 21000n,
    effectiveGasPrice: 1000000000n,
    logs: [{}, {}],
  };

  const result = summarizeReceipt(receipt, 104n);
  assert.equal(result.confirmations, "5");
  assert.equal(result.executionFeeWei, "21000000000000");
  assert.equal(result.gasUsed, "21000");
  assert.equal(result.logCount, 2);
});

test("reports zero confirmations if the latest block is behind the receipt", () => {
  const receipt = {
    transactionHash: `0x${"b".repeat(64)}`,
    status: "reverted",
    blockNumber: 10n,
    from: "0x0000000000000000000000000000000000000001",
    to: null,
    contractAddress: null,
    gasUsed: 1n,
    effectiveGasPrice: 1n,
    logs: [],
  };

  assert.equal(summarizeReceipt(receipt, 9n).confirmations, "0");
});
