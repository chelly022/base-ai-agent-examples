import test from "node:test";
import assert from "node:assert/strict";
import {
  EIP1271_MAGIC_VALUE,
  EIP1271_INVALID_VALUE,
  interpretEip1271Result,
  validateSignatureCheckInput
} from "./check.mjs";

const input = {
  wallet: "0x0000000000000000000000000000000000000001",
  digest: `0x${"a".repeat(64)}`,
  signature: "0x123456"
};

test("accepts a valid wallet, digest, and signature hex", () => {
  assert.deepEqual(validateSignatureCheckInput(input), input);
});

test("rejects malformed wallet address", () => {
  assert.throws(() => validateSignatureCheckInput({ ...input, wallet: "0x1234" }), /wallet must be/);
});

test("rejects digest with incorrect byte length", () => {
  assert.throws(() => validateSignatureCheckInput({ ...input, digest: "0xabcd" }), /digest must be/);
});

test("rejects missing or malformed signature bytes", () => {
  assert.throws(() => validateSignatureCheckInput({ ...input, signature: "0x" }), /signature must be/);
  assert.throws(() => validateSignatureCheckInput({ ...input, signature: "not-hex" }), /signature must be/);
});

test("classifies EIP-1271 magic value as valid", () => {
  assert.deepEqual(interpretEip1271Result(EIP1271_MAGIC_VALUE), {
    valid: true, status: "valid", result: EIP1271_MAGIC_VALUE
  });
});

test("classifies standard invalid magic value", () => {
  assert.deepEqual(interpretEip1271Result(EIP1271_INVALID_VALUE), {
    valid: false, status: "invalid", result: EIP1271_INVALID_VALUE
  });
});

test("does not treat an unexpected bytes4 value as valid", () => {
  assert.equal(interpretEip1271Result("0x12345678").status, "unexpected-magic-value");
  assert.equal(interpretEip1271Result("0x1234").status, "malformed-response");
});

test("accepts uppercase magic value and normalizes it", () => {
  assert.equal(interpretEip1271Result("0x1626BA7E").result, EIP1271_MAGIC_VALUE);
});
