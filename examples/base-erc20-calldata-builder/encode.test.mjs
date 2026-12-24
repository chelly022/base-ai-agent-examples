import test from "node:test";
import assert from "node:assert/strict";
import { encodeErc20Call } from "./encode.mjs";

const A = "0x0000000000000000000000000000000000000001";
const B = "0x0000000000000000000000000000000000000002";

test("encodes transfer selector and recipient/amount", () => {
  const data = encodeErc20Call("transfer", { to: A, amount: "100" });
  assert.equal(data.slice(0, 10), "0xa9059cbb");
  assert.equal(data.length, 2 + 8 + 64 * 2);
});

test("encodes approve", () => {
  assert.equal(encodeErc20Call("approve", { spender: A, amount: "0" }).slice(0, 10), "0x095ea7b3");
});

test("encodes transferFrom", () => {
  assert.equal(encodeErc20Call("transferFrom", { from: A, to: B, amount: "7" }).slice(0, 10), "0x23b872dd");
});

test("supports large amounts using decimal strings", () => {
  assert.doesNotThrow(() => encodeErc20Call("transfer", { to: A, amount: "100000000000000000000000000000" }));
});

test("rejects invalid addresses", () => {
  assert.throws(() => encodeErc20Call("transfer", { to: "bad", amount: "1" }), /valid 20-byte/);
});

test("rejects decimal, negative, and unsafe numeric amounts", () => {
  for (const amount of ["1.5", "-1", "1e6", "01", Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => encodeErc20Call("transfer", { to: A, amount }));
  }
});

test("rejects unknown method", () => {
  assert.throws(() => encodeErc20Call("mint", { to: A, amount: "1" }), /method must be/);
});
