import test from "node:test";
import assert from "node:assert/strict";
import { validateB20Config } from "./validate.mjs";

const base = {
  variant: "asset",
  version: 1,
  name: "Example Asset",
  symbol: "EXA",
  initialAdmin: "0x1111111111111111111111111111111111111111",
  decimals: 6,
  salt: "0x" + "ab".repeat(32),
  initCalls: ["0x1234", "0x"]
};

test("accepts a valid Asset manifest", () => {
  const result = validateB20Config(base);
  assert.equal(result.valid, true);
  assert.equal(result.issues.some(x => x.severity === "error"), false);
});

test("rejects Asset decimals outside the protocol range", () => {
  const result = validateB20Config({ ...base, decimals: 5 });
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(x => x.code === "ASSET_DECIMALS"));
});

test("rejects malformed salt and init call bytes", () => {
  const result = validateB20Config({ ...base, salt: "0x1234", initCalls: ["0xabc"] });
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(x => x.code === "SALT"));
  assert.ok(result.issues.some(x => x.code === "INIT_CALL_HEX"));
});

test("accepts a Stablecoin manifest with uppercase currency", () => {
  const result = validateB20Config({
    variant: "stablecoin", version: 1, name: "Example Dollar", symbol: "EXD",
    initialAdmin: base.initialAdmin, currency: "USD", salt: base.salt, initCalls: []
  });
  assert.equal(result.valid, true);
});

test("rejects lowercase Stablecoin currency", () => {
  const result = validateB20Config({
    variant: "stablecoin", version: 1, name: "Example Dollar", symbol: "EXD",
    initialAdmin: base.initialAdmin, currency: "Usd", salt: base.salt
  });
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(x => x.code === "CURRENCY"));
});

test("warns when initial admin is the zero address", () => {
  const result = validateB20Config({ ...base, initialAdmin: "0x" + "0".repeat(40) });
  assert.equal(result.valid, true);
  assert.ok(result.issues.some(x => x.code === "NO_INITIAL_ADMIN"));
});

test("rejects non-object input", () => {
  assert.equal(validateB20Config([]).valid, false);
});
