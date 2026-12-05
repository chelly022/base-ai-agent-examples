import test from "node:test";
import assert from "node:assert/strict";
import { inspectStorageSlot } from "./storage.mjs";

const ADDRESS = "0x1111111111111111111111111111111111111111";
const VALUE = `0x${"ab".repeat(32)}`;

function mockClient(chainId = 8453) {
  return {
    getChainId: async () => chainId,
    getStorageAt: async ({ address, slot, blockTag }) => {
      assert.equal(address, ADDRESS);
      assert.equal(slot, `0x${"0".repeat(63)}1`);
      assert.equal(blockTag, "latest");
      return VALUE;
    }
  };
}

test("reads a storage slot and normalizes a short slot index", async () => {
  const result = await inspectStorageSlot(mockClient(), ADDRESS, "0x1");
  assert.equal(result.chainId, 8453);
  assert.equal(result.slot, `0x${"0".repeat(63)}1`);
  assert.equal(result.value, VALUE);
});

test("supports Base Sepolia", async () => {
  const result = await inspectStorageSlot(mockClient(84532), ADDRESS, "0x01", "sepolia");
  assert.equal(result.network, "Base Sepolia");
  assert.equal(result.chainId, 84532);
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(
    () => inspectStorageSlot(mockClient(1), ADDRESS, "0x1"),
    /chain ID mismatch/
  );
});

test("rejects malformed contract addresses", async () => {
  await assert.rejects(
    () => inspectStorageSlot(mockClient(), "0x1234", "0x1"),
    /20-byte/
  );
});

test("rejects malformed storage slots", async () => {
  await assert.rejects(
    () => inspectStorageSlot(mockClient(), ADDRESS, "0x" + "1".repeat(65)),
    /1 to 64 nibbles/
  );
});

test("rejects unknown networks", async () => {
  await assert.rejects(
    () => inspectStorageSlot(mockClient(), ADDRESS, "0x1", "unknown"),
    /mainnet or sepolia/
  );
});
