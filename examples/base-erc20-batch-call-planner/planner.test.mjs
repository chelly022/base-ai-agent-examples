import test from "node:test";
import assert from "node:assert/strict";
import { planBatch } from "./planner.mjs";

const token = "0x1111111111111111111111111111111111111111";
const recipient = "0x2222222222222222222222222222222222222222";
const spender = "0x3333333333333333333333333333333333333333";

test("encodes transfer and approve entries in order", () => {
  const plan = planBatch({ tokenAddress: token, calls: [
    { method: "transfer", to: recipient, amount: "123" },
    { method: "approve", spender, amount: "0" },
  ] });
  assert.equal(plan.count, 2);
  assert.equal(plan.calls[0].functionName, "transfer");
  assert.equal(plan.calls[1].functionName, "approve");
  assert.match(plan.calls[0].calldata, /^0xa9059cbb/);
  assert.match(plan.calls[1].calldata, /^0x095ea7b3/);
});

test("rejects empty or excessive call lists", () => {
  assert.throws(() => planBatch({ tokenAddress: token, calls: [] }), /between 1 and 100/);
  assert.throws(() => planBatch({ tokenAddress: token, calls: Array(101).fill({ method: "transfer", to: recipient, amount: "1" }) }), /between 1 and 100/);
});

test("rejects unknown methods, invalid addresses, and malformed amounts", () => {
  assert.throws(() => planBatch({ tokenAddress: token, calls: [{ method: "mint" }] }), /transfer or approve/);
  assert.throws(() => planBatch({ tokenAddress: token, calls: [{ method: "transfer", to: "0x123", amount: "1" }] }), /valid address/);
  assert.throws(() => planBatch({ tokenAddress: token, calls: [{ method: "transfer", to: recipient, amount: "-1" }] }), /non-negative integer/);
});

test("rejects unsafe numeric values", () => {
  assert.throws(() => planBatch({ tokenAddress: token, calls: [{ method: "approve", spender, amount: Number.MAX_SAFE_INTEGER + 1 }] }), /must be safe/);
});

test("allows Base Mainnet and caller-specified chain context", () => {
  assert.equal(planBatch({ tokenAddress: token, calls: [{ method: "transfer", to: recipient, amount: "1" }] }).chainId, 8453);
  assert.equal(planBatch({ tokenAddress: token, chainId: 84532, calls: [{ method: "transfer", to: recipient, amount: "1" }] }).chainId, 84532);
});
