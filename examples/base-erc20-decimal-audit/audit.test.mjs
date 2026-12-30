import test from "node:test";
import assert from "node:assert/strict";
import { auditTokenMetadata, formatRawAmount } from "./audit.mjs";

test("normalizes token metadata and separates whole/fractional raw supply", () => {
  const r = auditTokenMetadata({address:"0x0000000000000000000000000000000000008453",name:"Demo",symbol:"D",decimals:6,totalSupply:"123456789"});
  assert.deepEqual(r.errors, []);
  assert.equal(r.normalized.wholeTokenUnits, "123");
  assert.equal(r.normalized.fractionalBaseUnits, "456789");
});

test("flags malformed address, decimals, and supply", () => {
  const r = auditTokenMetadata({address:"0x123",name:"",symbol:"",decimals:256,totalSupply:"-1"});
  assert.ok(r.errors.length >= 3);
  assert.ok(r.warnings.length >= 2);
});

test("formats integer token amount without floating point", () => {
  assert.equal(formatRawAmount("1234500", 4), "123.45");
  assert.equal(formatRawAmount("100", 2), "1");
  assert.equal(formatRawAmount("7", 0), "7");
});

test("rejects decimal notation and invalid precision", () => {
  assert.throws(() => formatRawAmount("1.2", 18), TypeError);
  assert.throws(() => formatRawAmount("10", 256), RangeError);
});
