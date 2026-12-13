import test from "node:test";
import assert from "node:assert/strict";
import { formatAllowance, parseAddress, parseNetwork } from "./allowance.mjs";

test("parses Base mainnet by default and accepts Base Sepolia", () => {
  assert.equal(parseNetwork(), "base");
  assert.equal(parseNetwork("BASE-SEPOLIA"), "base-sepolia");
});

test("rejects unsupported networks", () => {
  assert.throws(() => parseNetwork("ethereum"), /BASE_NETWORK/);
});

test("validates EVM addresses", () => {
  const address = "0x0000000000000000000000000000000000000001";
  assert.equal(parseAddress(address, "OWNER_ADDRESS"), address);
  assert.throws(() => parseAddress("0x1234", "OWNER_ADDRESS"), /OWNER_ADDRESS/);
});

test("formats token allowance without floating-point conversion", () => {
  assert.equal(formatAllowance(12345678901234567890n, 18), "12.34567890123456789");
  assert.equal(formatAllowance(2500n, 2), "25");
  assert.equal(formatAllowance(7n, 0), "7");
});

test("rejects invalid allowance values and decimals", () => {
  assert.throws(() => formatAllowance(1, 18), /bigint/);
  assert.throws(() => formatAllowance(-1n, 18), /non-negative/);
  assert.throws(() => formatAllowance(1n, 256), /decimals/);
});
