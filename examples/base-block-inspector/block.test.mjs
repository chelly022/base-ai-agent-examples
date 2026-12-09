import test from "node:test";
import assert from "node:assert/strict";
import { inspectBlock } from "./block.mjs";

const HASH = `0x${"a".repeat(64)}`;
const PARENT = `0x${"b".repeat(64)}`;

function mockClient({ chainId = 8453, block = {} } = {}) {
  return {
    getChainId: async () => chainId,
    getBlock: async (args) => {
      if (args.blockTag !== "latest" && args.blockNumber !== 123n) {
        throw new Error("unexpected block selector");
      }
      return {
        number: 123n,
        hash: HASH,
        parentHash: PARENT,
        timestamp: 1_765_000_000n,
        transactions: ["0x1", "0x2"],
        gasUsed: 5_000_000n,
        gasLimit: 10_000_000n,
        baseFeePerGas: 100_000_000n,
        ...block
      };
    }
  };
}

test("inspects the latest Base block", async () => {
  const result = await inspectBlock(mockClient(), "mainnet");
  assert.equal(result.network, "Base Mainnet");
  assert.equal(result.chainId, 8453);
  assert.equal(result.blockNumber, "123");
  assert.equal(result.transactionCount, 2);
  assert.equal(result.gasUsed, "5000000");
  assert.equal(result.gasLimit, "10000000");
  assert.equal(result.gasUtilization, "50.00%");
  assert.equal(result.baseFeePerGas, "100000000");
  assert.equal(result.readOnly, true);
});

test("supports a decimal block number", async () => {
  const result = await inspectBlock(mockClient(), "mainnet", "123");
  assert.equal(result.blockNumber, "123");
});

test("supports a hexadecimal block number", async () => {
  const result = await inspectBlock(mockClient(), "mainnet", "0x7b");
  assert.equal(result.blockNumber, "123");
});

test("supports Base Sepolia", async () => {
  const result = await inspectBlock(mockClient({ chainId: 84532 }), "sepolia");
  assert.equal(result.network, "Base Sepolia");
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(
    () => inspectBlock(mockClient({ chainId: 1 }), "mainnet"),
    /chain ID mismatch/
  );
});

test("rejects an unknown network", async () => {
  await assert.rejects(
    () => inspectBlock(mockClient(), "unknown"),
    /mainnet or sepolia/
  );
});

test("rejects malformed block selectors", async () => {
  await assert.rejects(
    () => inspectBlock(mockClient(), "mainnet", "-1"),
    /block number must be/
  );
});

test("rejects an empty block response", async () => {
  await assert.rejects(
    () => inspectBlock({ getChainId: async () => 8453, getBlock: async () => null }),
    /did not return/
  );
});

test("rejects invalid gas values", async () => {
  await assert.rejects(
    () => inspectBlock(mockClient({ block: { gasUsed: 11n, gasLimit: 10n } })),
    /invalid block gas values/
  );
});
