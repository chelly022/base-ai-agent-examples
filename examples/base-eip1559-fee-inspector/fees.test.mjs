import test from "node:test";
import assert from "node:assert/strict";
import { inspectFees } from "./fees.mjs";

function mockClient(chainId = 8453) {
  return {
    getChainId: async () => chainId,
    getBlock: async () => ({ number: 123n, baseFeePerGas: 1000000000n }),
    estimateFeesPerGas: async () => ({
      maxFeePerGas: 2500000000n,
      maxPriorityFeePerGas: 100000000n
    })
  };
}

test("returns Base Mainnet fee data as exact decimal strings", async () => {
  const result = await inspectFees(mockClient(), "mainnet");
  assert.equal(result.chainId, 8453);
  assert.equal(result.blockNumber, "123");
  assert.equal(result.baseFeePerGasWei, "1000000000");
  assert.equal(result.maxFeePerGasWei, "2500000000");
  assert.equal(result.maxPriorityFeePerGasWei, "100000000");
});

test("supports Base Sepolia with its own chain ID", async () => {
  const result = await inspectFees(mockClient(84532), "sepolia");
  assert.equal(result.network, "Base Sepolia");
  assert.equal(result.chainId, 84532);
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(() => inspectFees(mockClient(1), "mainnet"), /chain ID mismatch/);
});

test("rejects unknown network names", async () => {
  await assert.rejects(() => inspectFees(mockClient(), "testnet"), /mainnet or sepolia/);
});
