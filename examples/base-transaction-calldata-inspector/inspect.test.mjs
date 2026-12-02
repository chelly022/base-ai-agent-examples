import test from "node:test";
import assert from "node:assert/strict";
import { encodeFunctionData } from "viem";
import { inspectTransaction } from "./inspect.mjs";

const abi = [
  { type: "function", name: "transfer", stateMutability: "nonpayable", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "approve", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "transferFrom", stateMutability: "nonpayable", inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] }
];
const address = "0x0000000000000000000000000000000000000001";

test("decodes ERC-20 transfer with exact integer amount", () => {
  const data = encodeFunctionData({ abi, functionName: "transfer", args: [address, 12345678901234567890n] });
  const result = inspectTransaction({ to: address, data });
  assert.equal(result.functionName, "transfer");
  assert.equal(result.args[1], "12345678901234567890");
});

test("decodes approve calls", () => {
  const data = encodeFunctionData({ abi, functionName: "approve", args: [address, 500n] });
  assert.equal(inspectTransaction({ to: address, data }).functionName, "approve");
});

test("decodes transferFrom calls", () => {
  const data = encodeFunctionData({ abi, functionName: "transferFrom", args: [address, address, 10n] });
  assert.equal(inspectTransaction({ to: address, data }).functionName, "transferFrom");
});

test("labels empty calldata conservatively", () => {
  const result = inspectTransaction({ to: address, data: "0x", value: "1000" });
  assert.equal(result.kind, "native-transfer-or-empty-call");
  assert.equal(result.valueWei, "1000");
});

test("preserves unknown selectors without guessing", () => {
  const result = inspectTransaction({ to: address, data: "0x12345678" });
  assert.equal(result.kind, "unknown-calldata");
  assert.equal(result.selector, "0x12345678");
});

test("rejects invalid destination and malformed data", () => {
  assert.throws(() => inspectTransaction({ to: "bad", data: "0x" }), /valid EVM address/);
  assert.throws(() => inspectTransaction({ to: address, data: "not-hex" }), /hex string/);
});

test("rejects negative native value", () => {
  assert.throws(() => inspectTransaction({ to: address, data: "0x", value: "-1" }), /negative/);
});
