import test from "node:test";
import assert from "node:assert/strict";
import { buildPermitTypedData } from "./permit.mjs";

const input = {
  tokenName: "Example Token",
  tokenAddress: "0x1111111111111111111111111111111111111111",
  owner: "0x2222222222222222222222222222222222222222",
  spender: "0x3333333333333333333333333333333333333333",
  value: "1000000000000000000",
  nonce: "0",
  deadline: "2000000000",
};

test("builds EIP-2612 typed data bound to Base mainnet", () => {
  const result = buildPermitTypedData(input);
  assert.equal(result.domain.chainId, 8453n);
  assert.equal(result.domain.verifyingContract, input.tokenAddress);
  assert.equal(result.message.value, 1000000000000000000n);
  assert.match(result.digest, /^0x[0-9a-f]{64}$/);
});

test("supports Base Sepolia", () => {
  assert.equal(buildPermitTypedData({ ...input, chainId: "84532" }).domain.chainId, 84532n);
});

test("rejects unsupported chain IDs and malformed addresses", () => {
  assert.throws(() => buildPermitTypedData({ ...input, chainId: 1 }), /Base Mainnet/);
  assert.throws(() => buildPermitTypedData({ ...input, owner: "0x123" }), /valid EVM address/);
});

test("rejects unsafe JS numeric values and invalid integers", () => {
  assert.throws(() => buildPermitTypedData({ ...input, value: Number.MAX_SAFE_INTEGER + 1 }), /safe integer/);
  assert.throws(() => buildPermitTypedData({ ...input, nonce: "-1" }), /non-negative integer/);
});

test("same input produces stable digest", () => {
  assert.equal(buildPermitTypedData(input).digest, buildPermitTypedData(input).digest);
});
