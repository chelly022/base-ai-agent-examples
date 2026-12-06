import test from "node:test";
import assert from "node:assert/strict";
import { inspectERC1155Balance } from "./inspect.mjs";

const contract = "0x1111111111111111111111111111111111111111";
const account = "0x2222222222222222222222222222222222222222";

function mockClient(chainId = 8453) {
  return {
    getChainId: async () => chainId,
    readContract: async ({ functionName }) => {
      if (functionName === "balanceOf") return 900719925474099312345n;
      if (functionName === "uri") return "ipfs://example/{id}.json";
      throw new Error("unexpected function");
    }
  };
}

test("returns ERC-1155 balance as an exact decimal string and preserves URI", async () => {
  const result = await inspectERC1155Balance(mockClient(), contract, account, "42");
  assert.equal(result.chainId, 8453);
  assert.equal(result.tokenId, "42");
  assert.equal(result.balance, "900719925474099312345");
  assert.equal(result.metadataUri, "ipfs://example/{id}.json");
});

test("accepts hexadecimal token IDs and Base Sepolia", async () => {
  const result = await inspectERC1155Balance(mockClient(84532), contract, account, "0x2a", "sepolia");
  assert.equal(result.network, "Base Sepolia");
  assert.equal(result.tokenId, "42");
});

test("rejects an RPC connected to the wrong chain", async () => {
  await assert.rejects(
    () => inspectERC1155Balance(mockClient(1), contract, account, "1"),
    /chain ID mismatch/
  );
});

test("rejects an invalid contract address", async () => {
  await assert.rejects(
    () => inspectERC1155Balance(mockClient(), "not-an-address", account, "1"),
    /contract must be a valid EVM address/
  );
});

test("rejects an invalid account address", async () => {
  await assert.rejects(
    () => inspectERC1155Balance(mockClient(), contract, "bad", "1"),
    /account must be a valid EVM address/
  );
});

test("rejects malformed token IDs", async () => {
  await assert.rejects(
    () => inspectERC1155Balance(mockClient(), contract, account, "-1"),
    /tokenId must be a non-negative/
  );
});

test("rejects unknown networks", async () => {
  await assert.rejects(
    () => inspectERC1155Balance(mockClient(), contract, account, "1", "unknown"),
    /mainnet or sepolia/
  );
});
