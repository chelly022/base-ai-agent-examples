import test from "node:test";
import assert from "node:assert/strict";
import { checksumAddress, isChecksummedAddress } from "./checksum.mjs";

const VALID = "0x52908400098527886E0F7030069857D2E4169EE7";
const LOWER = VALID.toLowerCase();

test("keeps a valid EIP-55 checksum", () => {
  assert.equal(checksumAddress(VALID), VALID);
  assert.equal(isChecksummedAddress(VALID), true);
});

test("normalizes lowercase address to EIP-55", () => {
  assert.equal(checksumAddress(LOWER), VALID);
  assert.equal(isChecksummedAddress(LOWER), false);
});

test("accepts all-uppercase hex and normalizes it", () => {
  assert.equal(checksumAddress(VALID.toUpperCase().replace("0X", "0x")), VALID);
});

test("rejects invalid length and non-hex input", () => {
  assert.throws(() => checksumAddress("0x1234"), /20-byte hexadecimal/);
  assert.throws(() => checksumAddress("0xZ290840098527886E0F7030069857D2E4169EE7"), /20-byte hexadecimal/);
});

test("rejects a malformed mixed-case checksum", () => {
  assert.throws(() => checksumAddress("0x52908400098527886E0F7030069857D2E4169Ee7"));
});

test("returns false for malformed inputs", () => {
  assert.equal(isChecksummedAddress("nope"), false);
});
