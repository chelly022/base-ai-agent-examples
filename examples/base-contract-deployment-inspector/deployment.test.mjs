import test from "node:test";
import assert from "node:assert/strict";
import {
  parseNetwork,
  parseTransactionHash,
  summarizeDeployment,
} from "./deployment.mjs";

const hash = `0x${"a".repeat(64)}`;
const address = "0x1111111111111111111111111111111111111111";
const bytecode = "0x6001600055";

function fixture(overrides = {}) {
  return {
    transaction: { to: null, from: "0x2222222222222222222222222222222222222222" },
    receipt: {
      transactionHash: hash,
      status: "success",
      blockNumber: 123n,
      contractAddress: address,
      gasUsed: 100000n,
      effectiveGasPrice: 2000000000n,
    },
    runtimeBytecode: bytecode,
    ...overrides,
  };
}

test("validates supported Base networks", () => {
  assert.equal(parseNetwork("base"), "base");
  assert.equal(parseNetwork("base-sepolia"), "base-sepolia");
  assert.throws(() => parseNetwork("ethereum"), /BASE_NETWORK/);
});

test("validates a 32-byte transaction hash", () => {
  assert.equal(parseTransactionHash(hash), hash);
  assert.throws(() => parseTransactionHash("0x1234"), /32-byte transaction hash/);
  assert.throws(() => parseTransactionHash(undefined), /32-byte transaction hash/);
});

test("summarizes a successful contract deployment", () => {
  const result = summarizeDeployment(fixture());
  assert.equal(result.transactionHash, hash);
  assert.equal(result.status, "success");
  assert.equal(result.blockNumber, "123");
  assert.equal(result.creator, "0x2222222222222222222222222222222222222222");
  assert.equal(result.contractAddress, address);
  assert.equal(result.runtimeBytecodeBytes, 5);
  assert.equal(result.executionFeeWei, "200000000000000");
});

test("rejects ordinary transactions that are not contract creation", () => {
  assert.throws(
    () => summarizeDeployment(fixture({
      transaction: { to: address, from: address },
    })),
    /not a contract-creation/
  );
});

test("rejects reverted deployments", () => {
  assert.throws(
    () => summarizeDeployment(fixture({
      receipt: { ...fixture().receipt, status: "reverted" },
    })),
    /did not succeed/
  );
});

test("rejects a successful receipt without a contract address", () => {
  assert.throws(
    () => summarizeDeployment(fixture({
      receipt: { ...fixture().receipt, contractAddress: null },
    })),
    /no contract address/
  );
});

test("rejects empty or malformed runtime bytecode", () => {
  assert.throws(() => summarizeDeployment(fixture({ runtimeBytecode: "0x" })), /empty or malformed/);
  assert.throws(() => summarizeDeployment(fixture({ runtimeBytecode: "0xabc" })), /empty or malformed/);
});
