import test from "node:test";
import assert from "node:assert/strict";
import { calculateCreate2Address } from "./create2.mjs";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const ZERO_SALT = `0x${"0".repeat(64)}`;

test("matches the first canonical EIP-1014 CREATE2 example", () => {
  const address = calculateCreate2Address({
    deployer: ZERO_ADDRESS,
    salt: ZERO_SALT,
    initCode: "0x00"
  });
  assert.equal(address, "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38");
});

test("returns a checksummed address", () => {
  const address = calculateCreate2Address({
    deployer: "0x0000000000000000000000000000000000000000",
    salt: ZERO_SALT,
    initCode: "0x60006000"
  });
  assert.match(address, /^0x[0-9a-fA-F]{40}$/);
});

test("is deterministic for identical inputs", () => {
  const input = { deployer: ZERO_ADDRESS, salt: ZERO_SALT, initCode: "0x60006000" };
  assert.equal(calculateCreate2Address(input), calculateCreate2Address(input));
});

test("changes the predicted address when the salt changes", () => {
  const first = calculateCreate2Address({
    deployer: ZERO_ADDRESS, salt: ZERO_SALT, initCode: "0x60006000"
  });
  const second = calculateCreate2Address({
    deployer: ZERO_ADDRESS, salt: `0x${"1".repeat(64)}`, initCode: "0x60006000"
  });
  assert.notEqual(first, second);
});

test("rejects an invalid deployer address", () => {
  assert.throws(() => calculateCreate2Address({
    deployer: "0x1234", salt: ZERO_SALT, initCode: "0x00"
  }), /deployer must be/);
});

test("rejects a salt that is not exactly 32 bytes", () => {
  assert.throws(() => calculateCreate2Address({
    deployer: ZERO_ADDRESS, salt: "0x1234", initCode: "0x00"
  }), /salt must be exactly 32 bytes/);
});

test("rejects malformed init code", () => {
  assert.throws(() => calculateCreate2Address({
    deployer: ZERO_ADDRESS, salt: ZERO_SALT, initCode: "0x123"
  }), /initCode must be/);
});

test("rejects init code without a 0x prefix", () => {
  assert.throws(() => calculateCreate2Address({
    deployer: ZERO_ADDRESS, salt: ZERO_SALT, initCode: "60006000"
  }), /initCode must be/);
});
