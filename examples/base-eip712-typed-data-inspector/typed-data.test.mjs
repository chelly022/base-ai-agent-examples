import test from "node:test";
import assert from "node:assert/strict";
import { inspectTypedData } from "./typed-data.mjs";

const sample = {
  domain: {
    name: "Base Demo",
    version: "1",
    chainId: 8453,
    verifyingContract: "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC"
  },
  types: {
    TransferIntent: [
      { name: "recipient", type: "address" },
      { name: "amount", type: "uint256" }
    ]
  },
  primaryType: "TransferIntent",
  message: {
    recipient: "0x0000000000000000000000000000000000000001",
    amount: 1000n
  }
};

test("returns a deterministic EIP-712 digest for Base Mainnet", () => {
  const result = inspectTypedData(sample);
  assert.equal(result.network, "Base Mainnet");
  assert.equal(result.chainId, 8453);
  assert.equal(result.primaryType, "TransferIntent");
  assert.match(result.digest, /^0x[0-9a-f]{64}$/);
  assert.equal(result.digest, inspectTypedData(sample).digest);
});

test("accepts Base Sepolia", () => {
  const result = inspectTypedData({
    ...sample,
    domain: { ...sample.domain, chainId: 84532 }
  });
  assert.equal(result.network, "Base Sepolia");
});

test("rejects a non-Base chain ID", () => {
  assert.throws(
    () => inspectTypedData({ ...sample, domain: { ...sample.domain, chainId: 1 } }),
    /domain.chainId must be 8453/
  );
});

test("rejects missing chain ID", () => {
  const { chainId, ...domain } = sample.domain;
  assert.throws(
    () => inspectTypedData({ ...sample, domain }),
    /domain.chainId must be/
  );
});

test("rejects a primary type that is not declared", () => {
  assert.throws(
    () => inspectTypedData({ ...sample, primaryType: "Unknown" }),
    /primaryType must name a type/
  );
});

test("rejects malformed top-level input", () => {
  assert.throws(() => inspectTypedData(null), /typed data must be a JSON object/);
});

test("rejects an empty types object", () => {
  assert.throws(() => inspectTypedData({ ...sample, types: {} }), /types must be a non-empty object/);
});

test("rejects a non-object message", () => {
  assert.throws(() => inspectTypedData({ ...sample, message: [] }), /message must be an object/);
});
