import test from "node:test";
import assert from "node:assert/strict";
import {
  ERC1967_SLOTS,
  decodeAddressSlot,
  deriveErc1967Slot,
  parseContractAddress,
  parseNetwork,
  summarizeProxySlots,
} from "./proxy.mjs";

const ZERO = `0x${"0".repeat(64)}`;
const implementationAddress = "0x1111111111111111111111111111111111111111";
const adminAddress = "0x2222222222222222222222222222222222222222";
const beaconAddress = "0x3333333333333333333333333333333333333333";
const word = (address) => `0x${address.slice(2).padStart(64, "0")}`;

test("derives the canonical EIP-1967 implementation slot", () => {
  assert.equal(
    ERC1967_SLOTS.implementation,
    "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc"
  );
});

test("derives distinct 32-byte slots for implementation, admin, and beacon", () => {
  const slots = Object.values(ERC1967_SLOTS);
  assert.equal(slots.length, 3);
  assert.equal(new Set(slots).size, 3);
  for (const slot of slots) assert.match(slot, /^0x[0-9a-f]{64}$/);
  assert.equal(
    deriveErc1967Slot("eip1967.proxy.beacon"),
    ERC1967_SLOTS.beacon
  );
});

test("decodes a non-zero address from the low 20 bytes", () => {
  assert.equal(decodeAddressSlot(word(implementationAddress)), implementationAddress);
});

test("returns null for a zero address slot", () => {
  assert.equal(decodeAddressSlot(ZERO), null);
});

test("rejects malformed storage words", () => {
  assert.throws(() => decodeAddressSlot("0x1234"), /exactly 32 bytes/);
  assert.throws(() => decodeAddressSlot(null), /exactly 32 bytes/);
});

test("identifies an implementation proxy and reports its admin", () => {
  const result = summarizeProxySlots({
    implementation: word(implementationAddress),
    admin: word(adminAddress),
    beacon: ZERO,
  });
  assert.equal(result.proxyKind, "implementation");
  assert.equal(result.isProxy, true);
  assert.equal(result.implementation, implementationAddress);
  assert.equal(result.admin, adminAddress);
  assert.equal(result.beacon, null);
});

test("identifies a beacon proxy", () => {
  const result = summarizeProxySlots({
    implementation: ZERO,
    admin: ZERO,
    beacon: word(beaconAddress),
  });
  assert.equal(result.proxyKind, "beacon");
  assert.equal(result.isProxy, true);
  assert.equal(result.beacon, beaconAddress);
});

test("does not classify an address with empty slots as a proxy", () => {
  const result = summarizeProxySlots({
    implementation: ZERO,
    admin: ZERO,
    beacon: ZERO,
  });
  assert.equal(result.proxyKind, "not-detected");
  assert.equal(result.isProxy, false);
});

test("flags conflicting implementation and beacon slots as ambiguous", () => {
  const result = summarizeProxySlots({
    implementation: word(implementationAddress),
    admin: ZERO,
    beacon: word(beaconAddress),
  });
  assert.equal(result.proxyKind, "ambiguous");
  assert.equal(result.isProxy, false);
});

test("validates network names and contract addresses", () => {
  assert.equal(parseNetwork("base"), "base");
  assert.equal(parseNetwork("base-sepolia"), "base-sepolia");
  assert.throws(() => parseNetwork("ethereum"), /BASE_NETWORK/);
  assert.equal(parseContractAddress(implementationAddress), implementationAddress);
  assert.throws(() => parseContractAddress("not-an-address"), /CONTRACT_ADDRESS/);
});
