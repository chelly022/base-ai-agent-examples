import test from "node:test";
import assert from "node:assert/strict";
import { inspectTransactionNonces } from "./nonce.mjs";

const ADDRESS = "0x1111111111111111111111111111111111111111";

function mockClient({ chainId = 8453, latest = 12, pending = 15 } = {}) {
  return {
    getChainId: async () => chainId,
    getTransactionCount: async ({ address, blockTag }) => {
      assert.equal(address, ADDRESS);
      if (blockTag === "latest") return latest;
      if (blockTag === "pending") return pending;
      throw new Error("unexpected block tag");
    }
  };
}

test("compares latest and pending nonces", async () => {
  const result = await inspectTransactionNonces(mockClient(), ADDRESS);
  assert.equal(result.chainId, 8453);
  assert.equal(result.latestNonce, 12);
  assert.equal(result.pendingNonce, 15);
  assert.equal(result.pendingNonceDelta, 3);
});

test("supports Base Sepolia", async () => {
  const result = await inspectTransactionNonces(
    mockClient({ chainId: 84532, latest: 4, pending: 4 }),
    ADDRESS,
    "sepolia"
  );
  assert.equal(result.network, "Base Sepolia");
  assert.equal(result.pendingNonceDelta, 0);
});

test("reports zero delta when no pending nonce advance is visible", async () => {
  const result = await inspectTransactionNonces(
    mockClient({ latest: 9, pending: 9 }),
    ADDRESS
  );
  assert.equal(result.pendingNonceDelta, 0);
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(
    () => inspectTransactionNonces(mockClient({ chainId: 1 }), ADDRESS),
    /chain ID mismatch/
  );
});

test("rejects malformed addresses", async () => {
  await assert.rejects(
    () => inspectTransactionNonces(mockClient(), "0x1234"),
    /20-byte/
  );
});

test("rejects unknown networks", async () => {
  await assert.rejects(
    () => inspectTransactionNonces(mockClient(), ADDRESS, "unknown"),
    /mainnet or sepolia/
  );
});

test("rejects invalid RPC nonce values", async () => {
  await assert.rejects(
    () => inspectTransactionNonces(mockClient({ pending: -1 }), ADDRESS),
    /invalid pending nonce/
  );
});
