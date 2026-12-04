import test from "node:test";
import assert from "node:assert/strict";
import { inspectL1DataFee, GAS_PRICE_ORACLE } from "./fee.mjs";

function mockClient(chainId = 8453, fee = 123456789n) {
  return {
    getChainId: async () => chainId,
    readContract: async (args) => {
      assert.equal(args.address, GAS_PRICE_ORACLE);
      assert.equal(args.functionName, "getL1Fee");
      return fee;
    }
  };
}

test("returns the L1 data fee as an exact decimal string", async () => {
  const result = await inspectL1DataFee(mockClient(), "0x1234");
  assert.equal(result.chainId, 8453);
  assert.equal(result.serializedTransactionBytes, 2);
  assert.equal(result.l1DataFeeWei, "123456789");
});

test("supports Base Sepolia", async () => {
  const result = await inspectL1DataFee(mockClient(84532), "0xab", "sepolia");
  assert.equal(result.network, "Base Sepolia");
  assert.equal(result.chainId, 84532);
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(
    () => inspectL1DataFee(mockClient(1), "0x1234"),
    /chain ID mismatch/
  );
});

test("rejects malformed transaction bytes", async () => {
  await assert.rejects(
    () => inspectL1DataFee(mockClient(), "123"),
    /0x-prefixed, even-length hex bytes/
  );
});

test("rejects empty transaction bytes", async () => {
  await assert.rejects(
    () => inspectL1DataFee(mockClient(), "0x"),
    /0x-prefixed, even-length hex bytes/
  );
});

test("rejects unknown networks", async () => {
  await assert.rejects(
    () => inspectL1DataFee(mockClient(), "0x12", "unknown"),
    /mainnet or sepolia/
  );
});
